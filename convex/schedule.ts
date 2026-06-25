import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createScheduleEntry = mutation({
  args: {
    orderId: v.optional(v.id("orders")),
    entryType: v.union(
      v.literal("booked"),
      v.literal("available"),
      v.literal("blocked")
    ),
    title: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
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

    if (args.startTime >= args.endTime) throw new Error("Start time must be before end time");

    const conflict = await ctx.db
      .query("scheduleEntries")
      .withIndex("by_pro", (q) =>
        q.eq("proId", pro._id).gte("startTime", args.startTime).lt("startTime", args.endTime)
      )
      .first();
    if (conflict) throw new Error("Schedule conflict with existing entry");

    return await ctx.db.insert("scheduleEntries", {
      proId: pro._id,
      orderId: args.orderId,
      entryType: args.entryType,
      title: args.title,
      startTime: args.startTime,
      endTime: args.endTime,
      createdAt: Date.now(),
    });
  },
});

export const getProSchedule = query({
  args: {
    proId: v.id("pros"),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("scheduleEntries")
      .withIndex("by_pro", (q) => q.eq("proId", args.proId));

    if (args.startTime) {
      query = query.filter((q) => q.gte(q.field("startTime"), args.startTime!));
    }
    if (args.endTime) {
      query = query.filter((q) => q.lte(q.field("endTime"), args.endTime!));
    }

    return await query.order("asc").collect();
  },
});

export const deleteScheduleEntry = mutation({
  args: { entryId: v.id("scheduleEntries") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const entry = await ctx.db.get(args.entryId);
    if (!entry) throw new Error("Entry not found");

    const pro = await ctx.db
      .query("pros")
      .withIndex("by_profileId", (q) => q.eq("profileId", profile._id))
      .first();
    if (!pro || entry.proId !== pro._id) throw new Error("Not authorized");

    await ctx.db.delete(args.entryId);
  },
});
