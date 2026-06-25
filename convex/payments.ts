import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const initiateEscrow = mutation({
  args: {
    orderId: v.id("orders"),
    amount: v.number(),
    paystackRef: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");
    if (order.clientId !== profile._id) throw new Error("Not your order");

    const existing = await ctx.db
      .query("escrowTransactions")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();
    if (existing) throw new Error("Escrow already exists for this order");

    if (args.amount <= 0) throw new Error("Amount must be positive");

    const pro = await ctx.db.get(order.proId);
    if (!pro) throw new Error("Pro not found");
    const proProfile = await ctx.db.get(pro.profileId);

    return await ctx.db.insert("escrowTransactions", {
      orderId: args.orderId,
      clientId: profile._id,
      proId: proProfile!._id,
      amount: args.amount,
      status: "held",
      paystackRef: args.paystackRef,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const releaseEscrow = mutation({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");

    const isClient = order.clientId === profile._id;
    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();
    const isPro = pro && order.proId === pro._id;

    if (!isClient && !isPro) throw new Error("Not authorized");

    const escrow = await ctx.db
      .query("escrowTransactions")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();
    if (!escrow) throw new Error("No escrow found for this order");
    if (escrow.status !== "held") throw new Error("Escrow not in held status");

    await ctx.db.patch(escrow._id, {
      status: "released",
      updatedAt: Date.now(),
    });

    await ctx.db.patch(args.orderId, {
      escrowStatus: "released",
      updatedAt: Date.now(),
    });

    const proRecord = await ctx.db.get(order.proId);
    if (proRecord) {
      const proWallet = await ctx.db
        .query("wallets")
        .withIndex("by_user", (q) => q.eq("userId", proRecord.profileId))
        .first();

      if (proWallet) {
        const platformFee = Math.round(escrow.amount * 0.1);
        const proEarnings = escrow.amount - platformFee;

        await ctx.db.patch(proWallet._id, {
          balance: proWallet.balance + proEarnings,
          updatedAt: Date.now(),
        });

        await ctx.db.insert("walletTransactions", {
          walletId: proWallet._id,
          type: "credit",
          amount: proEarnings,
          description: `Payment for order (10% platform fee deducted)`,
          reference: escrow.paystackRef,
          orderId: args.orderId,
          createdAt: Date.now(),
        });
      }
    }

    return escrow._id;
  },
});

export const refundEscrow = mutation({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const escrow = await ctx.db
      .query("escrowTransactions")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();
    if (!escrow) throw new Error("No escrow found");
    if (escrow.status !== "held") throw new Error("Escrow not in held status");

    await ctx.db.patch(escrow._id, {
      status: "refunded",
      updatedAt: Date.now(),
    });

    await ctx.db.patch(args.orderId, {
      escrowStatus: "refunded",
      updatedAt: Date.now(),
    });

    const clientWallet = await ctx.db
      .query("wallets")
      .withIndex("by_user", (q) => q.eq("userId", escrow.clientId))
      .first();

    if (clientWallet) {
      await ctx.db.patch(clientWallet._id, {
        balance: clientWallet.balance + escrow.amount,
        updatedAt: Date.now(),
      });

      await ctx.db.insert("walletTransactions", {
        walletId: clientWallet._id,
        type: "credit",
        amount: escrow.amount,
        description: "Refund for cancelled order",
        orderId: args.orderId,
        createdAt: Date.now(),
      });
    }

    return escrow._id;
  },
});

export const getEscrowByOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("escrowTransactions")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();
  },
});
