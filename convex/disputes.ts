import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createDispute = mutation({
  args: {
    orderId: v.id("orders"),
    reason: v.string(),
    details: v.optional(v.string()),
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

    if (!isClient && !isPro) throw new Error("Not authorized to dispute this order");

    const reason = args.reason.trim();
    if (reason.length === 0) throw new Error("Reason is required");
    if (reason.length > 200) throw new Error("Reason too long");

    const details = args.details?.trim();
    if (details && details.length > 2000) throw new Error("Details too long");

    const existing = await ctx.db
      .query("disputes")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();
    if (existing) throw new Error("Dispute already exists for this order");

    return await ctx.db.insert("disputes", {
      orderId: args.orderId,
      reporterId: profile._id,
      reason,
      details,
      status: "open",
      createdAt: Date.now(),
    });
  },
});

export const getDisputes = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) return [];

    const asClient = await ctx.db
      .query("orders")
      .withIndex("by_client", (q) => q.eq("clientId", profile._id))
      .collect();

    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();

    let asPro: any[] = [];
    if (pro) {
      asPro = await ctx.db
        .query("orders")
        .withIndex("by_pro", (q) => q.eq("proId", pro._id))
        .collect();
    }

    const allOrderIds = [...asClient, ...asPro].map((o) => o._id);
    const disputes = [];
    for (const orderId of allOrderIds) {
      const dispute = await ctx.db
        .query("disputes")
        .withIndex("by_order", (q) => q.eq("orderId", orderId))
        .first();
      if (dispute) disputes.push(dispute);
    }

    return disputes;
  },
});

export const respondToDispute = mutation({
  args: {
    disputeId: v.id("disputes"),
    response: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const dispute = await ctx.db.get(args.disputeId);
    if (!dispute) throw new Error("Dispute not found");

    const order = await ctx.db.get(dispute.orderId);
    if (!order) throw new Error("Order not found");

    const isClient = order.clientId === profile._id;
    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();
    const isPro = pro && order.proId === pro._id;

    if (!isClient && !isPro) throw new Error("Not authorized");

    const response = args.response.trim();
    if (response.length === 0) throw new Error("Response cannot be empty");
    if (response.length > 2000) throw new Error("Response too long");

    await ctx.db.patch(args.disputeId, { status: "responded" });
  },
});
