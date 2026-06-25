import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getOrCreateWallet = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const existing = await ctx.db
      .query("wallets")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("wallets", {
      userId: profile._id,
      balance: 0,
      currency: "NGN",
      updatedAt: Date.now(),
    });
  },
});

export const getWallet = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) return null;

    return await ctx.db
      .query("wallets")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .first();
  },
});

export const creditWallet = mutation({
  args: {
    walletId: v.id("wallets"),
    amount: v.number(),
    description: v.string(),
    reference: v.optional(v.string()),
    orderId: v.optional(v.id("orders")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    if (args.amount <= 0) throw new Error("Amount must be positive");

    const wallet = await ctx.db.get(args.walletId);
    if (!wallet) throw new Error("Wallet not found");

    // Verify the caller owns this wallet
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile || wallet.userId !== profile._id) throw new Error("Not authorized");

    await ctx.db.patch(args.walletId, {
      balance: wallet.balance + args.amount,
      updatedAt: Date.now(),
    });

    return await ctx.db.insert("walletTransactions", {
      walletId: args.walletId,
      type: "credit",
      amount: args.amount,
      description: args.description,
      reference: args.reference,
      orderId: args.orderId,
      createdAt: Date.now(),
    });
  },
});

export const debitWallet = mutation({
  args: {
    walletId: v.id("wallets"),
    amount: v.number(),
    description: v.string(),
    reference: v.optional(v.string()),
    orderId: v.optional(v.id("orders")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    if (args.amount <= 0) throw new Error("Amount must be positive");

    const wallet = await ctx.db.get(args.walletId);
    if (!wallet) throw new Error("Wallet not found");

    // Verify the caller owns this wallet
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile || wallet.userId !== profile._id) throw new Error("Not authorized");

    if (wallet.balance < args.amount) throw new Error("Insufficient balance");

    await ctx.db.patch(args.walletId, {
      balance: wallet.balance - args.amount,
      updatedAt: Date.now(),
    });

    return await ctx.db.insert("walletTransactions", {
      walletId: args.walletId,
      type: "debit",
      amount: args.amount,
      description: args.description,
      reference: args.reference,
      orderId: args.orderId,
      createdAt: Date.now(),
    });
  },
});

export const getWalletTransactions = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) return [];

    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .first();
    if (!wallet) return [];

    const limit = args.limit ?? 50;

    return await ctx.db
      .query("walletTransactions")
      .withIndex("by_wallet", (q) => q.eq("walletId", wallet._id))
      .order("desc")
      .take(limit);
  },
});

export const createWithdrawal = mutation({
  args: {
    amount: v.number(),
    bankName: v.optional(v.string()),
    accountNumber: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    if (args.amount <= 0) throw new Error("Amount must be positive");
    if (args.amount < 1000) throw new Error("Minimum withdrawal is ₦1,000");

    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .first();
    if (!wallet) throw new Error("Wallet not found");
    if (wallet.balance < args.amount) throw new Error("Insufficient balance");

    await ctx.db.patch(wallet._id, {
      balance: wallet.balance - args.amount,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("walletTransactions", {
      walletId: wallet._id,
      type: "debit",
      amount: args.amount,
      description: "Withdrawal to bank",
      createdAt: Date.now(),
    });

    return await ctx.db.insert("withdrawals", {
      userId: profile._id,
      amount: args.amount,
      bankName: args.bankName,
      accountNumber: args.accountNumber,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const getWithdrawals = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) return [];

    return await ctx.db
      .query("withdrawals")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .order("desc")
      .take(20);
  },
});
