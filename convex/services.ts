import { query } from "./_generated/server";
import { v } from "convex/values";

export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("categories").collect();
  },
});

export const getTopPros = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;

    const pros = await ctx.db
      .query("pros")
      .filter((q) => q.eq(q.field("isAvailable"), true))
      .order("desc")
      .take(limit);

    const proList = await Promise.all(
      pros.map(async (pro) => {
        const profile = await ctx.db.get(pro.profileId);
        return {
          ...pro,
          fullName: profile?.fullName ?? "Unknown",
          details: pro,
        };
      })
    );

    return proList;
  },
});

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

export const getProById = query({
  args: { proId: v.id("pros") },
  handler: async (ctx, args) => {
    const pro = await ctx.db.get(args.proId);
    if (!pro) return null;

    const profile = await ctx.db.get(pro.profileId);
    const category = await ctx.db.get(pro.categoryId);

    return {
      ...pro,
      fullName: profile?.fullName ?? "Unknown",
      email: profile?.email ?? "",
      avatarStorageId: profile?.avatarStorageId,
      isVerified: profile?.isVerified ?? false,
      verificationStatus: profile?.verificationStatus ?? "unverified",
      categoryTitle: category?.title ?? "Service",
    };
  },
});

export const getProsByCategory = query({
  args: {
    categoryId: v.id("categories"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    const pros = await ctx.db
      .query("pros")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .filter((q) => q.eq(q.field("isAvailable"), true))
      .take(limit);

    return await Promise.all(
      pros.map(async (pro) => {
        const profile = await ctx.db.get(pro.profileId);
        return {
          ...pro,
          fullName: profile?.fullName ?? "Unknown",
          details: pro,
        };
      })
    );
  },
});

export const getCategoriesByIds = query({
  args: { ids: v.array(v.id("categories")) },
  handler: async (ctx, args) => {
    return await Promise.all(
      args.ids.map((id) => ctx.db.get(id))
    );
  },
});

export const searchCategories = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const q = args.query.trim();
    if (q.length === 0) {
      return await ctx.db.query("categories").collect();
    }
    return await ctx.db
      .query("categories")
      .withSearchIndex("search_title", (s) => s.search("title", q))
      .collect();
  },
});

export const searchPros = query({
  args: {
    query: v.string(),
    categoryId: v.optional(v.id("categories")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const q = args.query.trim();
    const limit = args.limit ?? 20;

    if (q.length === 0) {
      let query = ctx.db
        .query("pros")
        .filter((f) => f.eq(f.field("isAvailable"), true));
      if (args.categoryId) {
        query = query.filter((f) => f.eq(f.field("categoryId"), args.categoryId));
      }
      const pros = await query.take(limit);
      return await Promise.all(
        pros.map(async (pro) => {
          const profile = await ctx.db.get(pro.profileId);
          const category = await ctx.db.get(pro.categoryId);
          return { ...pro, fullName: profile?.fullName ?? "Unknown", categoryTitle: category?.title ?? "" };
        })
      );
    }

    const pros = await ctx.db
      .query("pros")
      .withSearchIndex("search_business", (s) => {
        let search = s.search("businessName", q);
        if (args.categoryId) {
          search = search.eq("categoryId", args.categoryId);
        }
        return search;
      })
      .collect();

    const results = await Promise.all(
      pros
        .filter((p) => p.isAvailable)
        .slice(0, limit)
        .map(async (pro) => {
          const profile = await ctx.db.get(pro.profileId);
          const category = await ctx.db.get(pro.categoryId);
          return { ...pro, fullName: profile?.fullName ?? "Unknown", categoryTitle: category?.title ?? "" };
        })
    );

    return results;
  },
});

export const getSimilarPros = query({
  args: {
    categoryId: v.id("categories"),
    excludeProId: v.id("pros"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 3;
    const pros = await ctx.db
      .query("pros")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .filter((q) => q.and(q.eq(q.field("isAvailable"), true), q.neq(q.field("_id"), args.excludeProId)))
      .order("desc")
      .take(limit);

    return await Promise.all(
      pros.map(async (pro) => {
        const profile = await ctx.db.get(pro.profileId);
        return { ...pro, fullName: profile?.fullName ?? "Unknown" };
      })
    );
  },
});

export const getProReviewStats = query({
  args: { proId: v.id("pros") },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_pro", (q) => q.eq("proId", args.proId))
      .collect();

    if (reviews.length === 0) return { total: 0, average: 0, breakdown: [0, 0, 0, 0, 0] };

    const breakdown = [0, 0, 0, 0, 0];
    let sum = 0;
    for (const r of reviews) {
      breakdown[r.rating - 1]++;
      sum += r.rating;
    }

    return {
      total: reviews.length,
      average: Math.round((sum / reviews.length) * 10) / 10,
      breakdown,
    };
  },
});

export const getNearestPros = query({
  args: {
    latitude: v.number(),
    longitude: v.number(),
    maxDistanceKm: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const maxDist = args.maxDistanceKm ?? 50;
    const limit = args.limit ?? 20;

    const allPros = await ctx.db.query("pros").collect();

    const nearbyPros = allPros
      .map((pro) => {
        if (!pro.latitude || !pro.longitude) return null;

        const distance = getDistanceFromLatLonInKm(
          args.latitude,
          args.longitude,
          pro.latitude,
          pro.longitude
        );

        if (distance <= maxDist) {
          return { ...pro, distance };
        }
        return null;
      })
      .filter(Boolean)
      .sort((a: any, b: any) => a.distance - b.distance)
      .slice(0, limit);

    const results = await Promise.all(
      nearbyPros.map(async (pro: any) => {
        const profile = await ctx.db.get(pro.profileId);
        return {
          ...profile,
          details: pro,
          distance: pro.distance,
        };
      })
    );

    return results;
  },
});
