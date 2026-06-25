import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const ensureProfile = mutation({
  args: {
    email: v.optional(v.string()),
    fullName: v.optional(v.string()),
    phone: v.optional(v.string()),
    role: v.optional(v.union(v.literal("client"), v.literal("pro"))),
    categoryId: v.optional(v.id("categories")),
    categoryName: v.optional(v.string()),
    suburb: v.optional(v.string()),
    state: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    avatarStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthenticated call to ensureProfile");
    }

    // Check if profile exists
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      // Update existing profile with any provided fields
      const updates: Record<string, any> = { updatedAt: Date.now() };
      if (args.fullName) updates.fullName = args.fullName;
      if (args.phone) updates.phone = args.phone;
      if (args.role) updates.role = args.role;
      if (args.email) updates.email = args.email;
      if (args.suburb !== undefined) updates.suburb = args.suburb;
      if (args.state !== undefined) updates.state = args.state;
      if (args.latitude !== undefined) updates.latitude = args.latitude;
      if (args.longitude !== undefined) updates.longitude = args.longitude;
      if (args.avatarStorageId !== undefined) updates.avatarStorageId = args.avatarStorageId;

      await ctx.db.patch(existing._id, updates);

      // If role is pro and categoryId provided, create/update pro record
      if (args.role === "pro" && args.categoryId) {
        const existingPro = await ctx.db
          .query("pros")
          .withIndex("by_profileId", (q) => q.eq("profileId", existing._id))
          .first();

        if (existingPro) {
          await ctx.db.patch(existingPro._id, { categoryId: args.categoryId });
        } else {
          await ctx.db.insert("pros", {
            profileId: existing._id,
            categoryId: args.categoryId,
            businessName: args.fullName || "",
            rating: 0,
            experienceYears: 0,
            jobsCompleted: 0,
            basePriceNaira: 0,
            latitude: 0,
            longitude: 0,
            isAvailable: true,
            updatedAt: Date.now(),
          });
        }
      }

      return existing._id;
    }

    const identity = await ctx.auth.getUserIdentity();
    const email = args.email ?? identity?.email ?? "";
    const role = args.role ?? "client";

    // Create new profile
    const newProfileId = await ctx.db.insert("profiles", {
      userId,
      email,
      fullName: args.fullName || email.split("@")[0],
      phone: args.phone,
      role,
      isVerified: false,
      verificationStatus: "unverified",
      suburb: args.suburb,
      state: args.state,
      latitude: args.latitude,
      longitude: args.longitude,
      avatarStorageId: args.avatarStorageId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // If role is pro, create pro record with categoryId
    if (role === "pro" && args.categoryId) {
      await ctx.db.insert("pros", {
        profileId: newProfileId,
        categoryId: args.categoryId,
        businessName: args.fullName || email.split("@")[0],
        rating: 0,
        experienceYears: 0,
        jobsCompleted: 0,
        basePriceNaira: 0,
        latitude: 0,
        longitude: 0,
        isAvailable: true,
        updatedAt: Date.now(),
      });
    }

    return newProfileId;
  },
});

export const updateLocation = mutation({
  args: {
    suburb: v.string(),
    state: v.string(),
    latitude: v.number(),
    longitude: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated — please wait for sign-in to complete");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found — please complete onboarding first");

    await ctx.db.patch(profile._id, {
      suburb: args.suburb,
      state: args.state,
      latitude: args.latitude,
      longitude: args.longitude,
      updatedAt: Date.now(),
    });

    return profile._id;
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
      
    if (!profile) return null;

    let avatarUrl = null;
    if (profile.avatarStorageId) {
      avatarUrl = await ctx.storage.getUrl(profile.avatarStorageId);
    }

    // Get the auth accounts to find their actual login email
    const authAccounts = await ctx.db
      .query("authAccounts")
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();
    
    // Find the password provider or fallback to google
    const passAccount = authAccounts.find(a => a.provider === "password");
    const authEmail = passAccount?.providerAccountId || profile.email;

    return { ...profile, avatarUrl, authEmail };
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});
