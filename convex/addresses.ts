import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createAddress = mutation({
  args: {
    label: v.string(),
    streetAddress: v.string(),
    latitude: v.number(),
    longitude: v.number(),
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

    if (args.label.length > 50) throw new Error("Label too long");
    if (args.streetAddress.length > 500) throw new Error("Address too long");

    if (args.isDefault) {
      const existing = await ctx.db
        .query("userAddresses")
        .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
        .collect();
      for (const addr of existing) {
        if (addr.isDefault) await ctx.db.patch(addr._id, { isDefault: false });
      }
    }

    return await ctx.db.insert("userAddresses", {
      profileId: profile._id,
      label: args.label.trim(),
      streetAddress: args.streetAddress.trim(),
      latitude: args.latitude,
      longitude: args.longitude,
      isDefault: args.isDefault,
      createdAt: Date.now(),
    });
  },
});

export const getAddresses = query({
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
      .query("userAddresses")
      .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
      .order("desc")
      .collect();
  },
});

export const updateAddress = mutation({
  args: {
    addressId: v.id("userAddresses"),
    label: v.optional(v.string()),
    streetAddress: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    isDefault: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const address = await ctx.db.get(args.addressId);
    if (!address || address.profileId !== profile._id) throw new Error("Not authorized");

    const updates: Record<string, any> = {};
    if (args.label !== undefined) updates.label = args.label.trim();
    if (args.streetAddress !== undefined) updates.streetAddress = args.streetAddress.trim();
    if (args.latitude !== undefined) updates.latitude = args.latitude;
    if (args.longitude !== undefined) updates.longitude = args.longitude;
    if (args.isDefault !== undefined) {
      updates.isDefault = args.isDefault;
      if (args.isDefault) {
        const existing = await ctx.db
          .query("userAddresses")
          .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
          .collect();
        for (const addr of existing) {
          if (addr.isDefault && addr._id !== args.addressId) {
            await ctx.db.patch(addr._id, { isDefault: false });
          }
        }
      }
    }

    await ctx.db.patch(args.addressId, updates);
  },
});

export const deleteAddress = mutation({
  args: { addressId: v.id("userAddresses") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const address = await ctx.db.get(args.addressId);
    if (!address || address.profileId !== profile._id) throw new Error("Not authorized");

    await ctx.db.delete(args.addressId);
  },
});
