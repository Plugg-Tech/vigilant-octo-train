import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const submitVerification = mutation({
  args: {
    idType: v.string(),
    idNumber: v.string(),
    idPhotoStorageId: v.id("_storage"),
    selfiePhotoStorageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const existing = await ctx.db
      .query("verificationDocuments")
      .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
      .filter((q) => q.neq(q.field("status"), "rejected"))
      .first();

    if (existing) {
      if (existing.status === "pending") throw new Error("Verification already pending");
      if (existing.status === "approved") throw new Error("Already verified");
    }

    await ctx.db.patch(profile._id, {
      verificationStatus: "pending",
      updatedAt: Date.now(),
    });

    return await ctx.db.insert("verificationDocuments", {
      profileId: profile._id,
      idType: args.idType,
      idNumber: args.idNumber,
      idPhotoStorageId: args.idPhotoStorageId,
      selfiePhotoStorageId: args.selfiePhotoStorageId,
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const getMyVerification = query({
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
      .query("verificationDocuments")
      .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
      .order("desc")
      .first();
  },
});

export const getPendingVerifications = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile || profile.role !== "admin") return [];

    const pending = await ctx.db
      .query("verificationDocuments")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .order("asc")
      .collect();

    return await Promise.all(
      pending.map(async (doc) => {
        const proProfile = await ctx.db.get(doc.profileId);
        return { ...doc, proProfile };
      })
    );
  },
});

export const reviewVerification = mutation({
  args: {
    documentId: v.id("verificationDocuments"),
    status: v.union(v.literal("approved"), v.literal("rejected")),
    rejectionReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile || profile.role !== "admin") throw new Error("Not authorized");

    const doc = await ctx.db.get(args.documentId);
    if (!doc) throw new Error("Document not found");
    if (doc.status !== "pending") throw new Error("Already reviewed");

    await ctx.db.patch(args.documentId, {
      status: args.status,
      rejectionReason: args.rejectionReason,
      reviewedBy: profile._id,
      reviewedAt: Date.now(),
      updatedAt: Date.now(),
    });

    const newStatus = args.status === "approved" ? "verified" : "rejected";
    await ctx.db.patch(doc.profileId, {
      verificationStatus: newStatus,
      isVerified: args.status === "approved",
      updatedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: doc.profileId,
      title: args.status === "approved" ? "Verification Approved!" : "Verification Rejected",
      body: args.status === "approved"
        ? "Your identity has been verified. You can now accept jobs!"
        : `Your verification was rejected. ${args.rejectionReason || "Please try again."}`,
      isRead: false,
      createdAt: Date.now(),
    });

    return doc._id;
  },
});
