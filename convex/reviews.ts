import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createReview = mutation({
  args: {
    orderId: v.id("orders"),
    rating: v.number(),
    comment: v.optional(v.string()),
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
    if (order.status !== "completed") throw new Error("Can only review completed orders");

    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();
    if (existing) throw new Error("Already reviewed this order");

    if (args.rating < 1 || args.rating > 5) throw new Error("Rating must be between 1 and 5");

    const comment = args.comment?.trim();
    if (comment && comment.length > 2000) throw new Error("Comment must be under 2000 characters");

    const reviewId = await ctx.db.insert("reviews", {
      orderId: args.orderId,
      clientId: profile._id,
      proId: order.proId,
      rating: Math.round(args.rating),
      comment,
      createdAt: Date.now(),
    });

    const proReviews = await ctx.db
      .query("reviews")
      .withIndex("by_pro", (q) => q.eq("proId", order.proId))
      .collect();

    const avgRating = proReviews.reduce((sum, r) => sum + r.rating, 0) / proReviews.length;
    await ctx.db.patch(order.proId, { rating: Math.round(avgRating * 10) / 10 });

    return reviewId;
  },
});

export const getProReviews = query({
  args: {
    proId: v.id("pros"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;

    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_pro", (q) => q.eq("proId", args.proId))
      .order("desc")
      .take(limit);

    return await Promise.all(
      reviews.map(async (review) => {
        const client = await ctx.db.get(review.clientId);
        return { ...review, clientName: client?.fullName ?? "Anonymous" };
      })
    );
  },
});

export const getReviewByOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();
  },
});
