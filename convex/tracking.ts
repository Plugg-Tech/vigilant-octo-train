import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getOrderTracking = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) return null;

    const order = await ctx.db.get(args.orderId);
    if (!order) return null;

    const isClient = order.clientId === profile._id;
    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();
    const isPro = pro && order.proId === pro._id;

    if (!isClient && !isPro) return null;

    const proRecord = await ctx.db.get(order.proId);
    const proProfile = proRecord ? await ctx.db.get(proRecord.profileId) : null;

    const trackingHistory = await ctx.db
      .query("trackingUpdates")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .order("desc")
      .take(50);

    const latestLocation = trackingHistory[0] || null;

    return {
      order,
      proProfile,
      proLocation: latestLocation
        ? { latitude: latestLocation.latitude, longitude: latestLocation.longitude }
        : {
            latitude: proRecord?.latitude,
            longitude: proRecord?.longitude,
          },
      trackingHistory,
      statusSteps: [
        { key: "pending", label: "Order Placed", done: true, time: order.createdAt },
        { key: "accepted", label: "Pro Accepted", done: ["accepted", "in_progress", "completed"].includes(order.status), time: order.status === "accepted" || order.status === "in_progress" || order.status === "completed" ? order.updatedAt : undefined },
        { key: "in_progress", label: "In Progress", done: ["in_progress", "completed"].includes(order.status), time: order.status === "in_progress" || order.status === "completed" ? order.updatedAt : undefined },
        { key: "completed", label: "Completed", done: order.status === "completed", time: order.status === "completed" ? order.updatedAt : undefined },
      ],
    };
  },
});

export const updateProLocation = mutation({
  args: {
    latitude: v.number(),
    longitude: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();
    if (!pro) throw new Error("Pro profile not found");

    if (args.latitude < -90 || args.latitude > 90) throw new Error("Invalid latitude");
    if (args.longitude < -180 || args.longitude > 180) throw new Error("Invalid longitude");

    await ctx.db.patch(pro._id, {
      latitude: args.latitude,
      longitude: args.longitude,
    });

    const activeOrder = await ctx.db
      .query("orders")
      .withIndex("by_pro", (q) => q.eq("proId", pro._id))
      .filter((q) => q.eq(q.field("status"), "in_progress"))
      .order("desc")
      .first();

    if (activeOrder) {
      await ctx.db.insert("trackingUpdates", {
        orderId: activeOrder._id,
        proId: pro._id,
        latitude: args.latitude,
        longitude: args.longitude,
        createdAt: Date.now(),
      });
    }
  },
});
