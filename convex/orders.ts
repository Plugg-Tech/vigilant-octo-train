import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const createOrder = mutation({
  args: {
    proId: v.id("pros"),
    categoryId: v.id("categories"),
    categoryName: v.string(),
    description: v.optional(v.string()),
    address: v.optional(v.string()),
    clientLat: v.number(),
    clientLng: v.number(),
    scheduledAt: v.number(),
    amountNaira: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    if (!args.description || args.description.trim().length === 0) {
      throw new Error("Description is required");
    }
    if (args.description.length > 2000) {
      throw new Error("Description must be under 2000 characters");
    }
    if (args.amountNaira <= 0) {
      throw new Error("Amount must be greater than zero");
    }
    if (args.amountNaira > 10000000) {
      throw new Error("Amount exceeds maximum");
    }

    const pro = await ctx.db.get(args.proId);
    if (!pro) throw new Error("Pro not found");

    const orderId = await ctx.db.insert("orders", {
      clientId: profile._id,
      proId: args.proId,
      categoryId: args.categoryId,
      categoryName: args.categoryName,
      description: args.description?.trim(),
      address: args.address?.trim(),
      clientLat: args.clientLat,
      clientLng: args.clientLng,
      scheduledAt: args.scheduledAt,
      amountNaira: args.amountNaira,
      status: "pending",
      escrowStatus: "none",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const proProfile = await ctx.db.get(pro.profileId);
    if (proProfile) {
      const existing = await ctx.db
        .query("conversations")
        .withIndex("by_participants", (q) =>
          q.eq("clientId", profile._id).eq("proId", proProfile._id)
        )
        .first();

      if (!existing) {
        await ctx.db.insert("conversations", {
          clientId: profile._id,
          proId: proProfile._id,
          orderId,
          updatedAt: Date.now(),
          createdAt: Date.now(),
        });
      }

      await ctx.scheduler.runAfter(0, api.push.sendNotification, {
        userId: proProfile._id,
        title: "New Job Request!",
        body: `${profile.fullName || "A client"} requested a ${args.categoryName} service.`,
        data: { orderId, type: "new_order" },
      });
    }

    return orderId;
  },
});

export const getClientOrders = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!profile) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_client", (q) => q.eq("clientId", profile._id))
      .order("desc")
      .collect();

    return await Promise.all(
      orders.map(async (order) => {
        const pro = await ctx.db.get(order.proId);
        return { ...order, pro };
      })
    );
  },
});

export const getProOrders = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!profile) return [];

    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();

    if (!pro) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_pro", (q) => q.eq("proId", pro._id))
      .order("desc")
      .collect();

    return await Promise.all(
      orders.map(async (order) => {
        const client = await ctx.db.get(order.clientId);
        return { ...order, client };
      })
    );
  },
});

export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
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

    if (!isClient && !isPro) throw new Error("Not authorized to update this order");

    // Role-based transition validation
    const proTransitions: Record<string, string[]> = {
      pending: ["accepted", "cancelled"], // Added "cancelled" so pros can decline
      accepted: ["in_progress"],
      in_progress: ["completed"],
    };
    const clientTransitions: Record<string, string[]> = {
      pending: ["cancelled"],
      accepted: ["cancelled"],
    };

    const allowedTransitions = isPro ? proTransitions[order.status] : clientTransitions[order.status];
    if (!allowedTransitions?.includes(args.status)) {
      throw new Error(`Cannot transition from ${order.status} to ${args.status} as ${isPro ? "pro" : "client"}`);
    }

    await ctx.db.patch(args.orderId, {
      status: args.status,
      updatedAt: Date.now(),
      ...(args.status === "completed" ? { completedAt: Date.now() } : {}),
    });

    const proRecord = await ctx.db.get(order.proId);
    const proProfile = proRecord ? await ctx.db.get(proRecord.profileId) : null;

    if (args.status === "accepted" && proProfile) {
      const title = "Order Accepted!";
      const body = `${proProfile.fullName || "A professional"} accepted your order for ${order.categoryName}`;
      await ctx.db.insert("notifications", {
        userId: order.clientId,
        title,
        body,
        link: `/(screens)/order/${args.orderId}`,
        isRead: false,
        createdAt: Date.now(),
      });
      await ctx.scheduler.runAfter(0, api.push.sendNotification, {
        userId: order.clientId,
        title,
        body,
        data: { orderId: args.orderId, type: "order_accepted" },
      });
    }

    if (args.status === "in_progress" && proProfile) {
      const title = "Job Started";
      const body = `${proProfile.fullName || "A professional"} has started working on your ${order.categoryName} order`;
      await ctx.db.insert("notifications", {
        userId: order.clientId,
        title,
        body,
        link: `/(screens)/order/${args.orderId}`,
        isRead: false,
        createdAt: Date.now(),
      });
      await ctx.scheduler.runAfter(0, api.push.sendNotification, {
        userId: order.clientId,
        title,
        body,
        data: { orderId: args.orderId, type: "order_in_progress" },
      });
    }

    if (args.status === "completed") {
      const title = "Job Completed!";
      const body = `Your ${order.categoryName} order has been completed. Rate your experience!`;
      await ctx.db.insert("notifications", {
        userId: order.clientId,
        title,
        body,
        link: `/(screens)/review/${args.orderId}`,
        isRead: false,
        createdAt: Date.now(),
      });
      await ctx.scheduler.runAfter(0, api.push.sendNotification, {
        userId: order.clientId,
        title,
        body,
        data: { orderId: args.orderId, type: "order_completed" },
      });
    }

    if (args.status === "cancelled") {
      const recipientId = isClient ? order.clientId : (proProfile?._id ?? order.clientId);
      await ctx.db.insert("notifications", {
        userId: recipientId,
        title: "Order Cancelled",
        body: `An order for ${order.categoryName} has been cancelled`,
        link: `/(screens)/order/${args.orderId}`,
        isRead: false,
        createdAt: Date.now(),
      });
    }
  },
});

export const getOrderById = query({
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
    const clientProfile = await ctx.db.get(order.clientId);

    const review = await ctx.db
      .query("reviews")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();

    const escrow = await ctx.db
      .query("escrowTransactions")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .first();

    return {
      ...order,
      proProfile,
      clientProfile,
      review,
      escrow,
    };
  },
});
