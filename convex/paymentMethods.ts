import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const addPaymentMethod = mutation({
  args: {
    authorizationCode: v.string(),
    last4: v.string(),
    brand: v.string(),
    isDefault: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    if (args.last4.length !== 4) throw new Error("Invalid card details");
    if (args.brand.length > 20) throw new Error("Invalid brand");

    if (args.isDefault) {
      const existing = await ctx.db
        .query("paymentMethods")
        .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
        .collect();
      for (const method of existing) {
        if (method.isDefault) await ctx.db.patch(method._id, { isDefault: false });
      }
    }

    return await ctx.db.insert("paymentMethods", {
      profileId: profile._id,
      authorizationCode: args.authorizationCode,
      last4: args.last4,
      brand: args.brand,
      isDefault: args.isDefault,
      createdAt: Date.now(),
    });
  },
});

export const getPaymentMethods = query({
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
      .query("paymentMethods")
      .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
      .order("desc")
      .collect();
  },
});

export const removePaymentMethod = mutation({
  args: { methodId: v.id("paymentMethods") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const method = await ctx.db.get(args.methodId);
    if (!method || method.profileId !== profile._id) throw new Error("Not authorized");

    await ctx.db.delete(args.methodId);
  },
});
