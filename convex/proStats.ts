import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getProStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) return null;

    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();
    if (!pro) return null;

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_pro", (q) => q.eq("proId", pro._id))
      .collect();

    const completedOrders = orders.filter((o) => o.status === "completed");
    const pendingOrders = orders.filter((o) => o.status === "pending");
    const activeOrders = orders.filter((o) => o.status === "accepted" || o.status === "in_progress");

    const activeEscrow = orders
      .filter((o) => o.escrowStatus === "held" && (o.status === "pending" || o.status === "accepted" || o.status === "in_progress"))
      .reduce((sum, o) => sum + o.amountNaira, 0);

    const totalEarnings = completedOrders.reduce((sum, o) => sum + o.amountNaira, 0);
    const platformFee = Math.round(totalEarnings * 0.1);
    const netEarnings = totalEarnings - platformFee;

    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    const thisMonthOrders = completedOrders.filter(
      (o) => o.updatedAt >= thisMonth.getTime()
    );
    const thisMonthEarnings = thisMonthOrders.reduce((sum, o) => sum + o.amountNaira, 0);

    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_pro", (q) => q.eq("proId", pro._id))
      .collect();
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .first();

    return {
      totalJobs: orders.length,
      completedJobs: completedOrders.length,
      pendingJobs: pendingOrders.length,
      activeJobs: activeOrders.length,
      activeEscrow,
      totalEarnings,
      platformFee,
      netEarnings,
      thisMonthEarnings,
      thisMonthJobs: thisMonthOrders.length,
      avgRating: Math.round(avgRating * 10) / 10,
      totalReviews: reviews.length,
      walletBalance: wallet?.balance ?? 0,
      recentOrders: await Promise.all(
        completedOrders.slice(0, 5).map(async (order) => {
          const client = await ctx.db.get(order.clientId);
          return { ...order, client };
        })
      ),
    };
  },
});
