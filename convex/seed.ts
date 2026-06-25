import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const generateMockData = mutation({
  args: {
    clearFirst: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // 1. Clear existing data if requested
    if (args.clearFirst !== false) {
      const tables = ["profiles", "pros", "categories", "orders", "reviews", "conversations", "messages"] as const;
      for (const table of tables) {
        const records = await ctx.db.query(table).collect();
        for (const record of records) {
          await ctx.db.delete(record._id);
        }
      }
    }

    // 2. Generate Categories
    const categoriesData = [
      { title: "Cleaning", icon: "cleaning-services", description: "Deep cleaning for homes and offices." },
      { title: "Plumbing", icon: "plumbing", description: "Fix leaks, pipe issues, and bathroom installations." },
      { title: "Electrical", icon: "electrical-services", description: "Wiring, socket repair, and appliance installation." },
      { title: "Carpentry", icon: "handyman", description: "Furniture repair, roofing, and custom woodwork." },
      { title: "Painting", icon: "format-paint", description: "Interior and exterior wall painting." },
      { title: "AC Repair", icon: "ac-unit", description: "Air conditioning maintenance and repair." },
    ];

    const categoryIds: Record<string, Id<"categories">> = {};
    for (const cat of categoriesData) {
      const id = await ctx.db.insert("categories", cat);
      categoryIds[cat.title] = id;
    }

    // 3. Generate Mock Clients
    const clientData = [
      { fullName: "Oluwaseun Adeyemi", email: "oluwaseun@example.com", lat: 6.5244, lng: 3.3792 },
      { fullName: "Nneka Okafor", email: "nneka@example.com", lat: 6.4654, lng: 3.4064 },
    ];

    const clientIds: Id<"profiles">[] = [];
    for (const c of clientData) {
      const id = await ctx.db.insert("profiles", {
        userId: "mock_client_" + Math.random().toString(36).substr(2, 9),
        fullName: c.fullName,
        email: c.email,
        role: "client",
        isVerified: true,
        verificationStatus: "verified",
        latitude: c.lat,
        longitude: c.lng,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      clientIds.push(id);
    }

    // 4. Generate Mock Pros
    const prosData = [
      {
        name: "Tunde The Plumber",
        email: "tunde.plumb@example.com",
        cat: "Plumbing",
        businessName: "Tunde Expert Plumbing Services",
        about: "Over 10 years fixing leaks across Lagos mainland and island. Quality guaranteed.",
        exp: 10,
        jobs: 142,
        price: 15000,
        lat: 6.5000,
        lng: 3.3800,
      },
      {
        name: "Amaka Cleaners",
        email: "amaka.clean@example.com",
        cat: "Cleaning",
        businessName: "Amaka Spotless Cleaning",
        about: "We leave your home smelling fresh and looking immaculate. Same-day service available.",
        exp: 4,
        jobs: 89,
        price: 10000,
        lat: 6.4500,
        lng: 3.4000,
      },
      {
        name: "Bayo Electricals",
        email: "bayo.elect@example.com",
        cat: "Electrical",
        businessName: "Bayo Lightning Fast Repairs",
        about: "Safe and reliable electrical work. From changing bulbs to full house rewiring.",
        exp: 7,
        jobs: 210,
        price: 12000,
        lat: 6.5500,
        lng: 3.3500,
      },
      {
        name: "Chidi Woodworks",
        email: "chidi.wood@example.com",
        cat: "Carpentry",
        businessName: "Chidi Premium Furniture",
        about: "Bespoke furniture and quick repairs. Let's make your home beautiful.",
        exp: 15,
        jobs: 300,
        price: 25000,
        lat: 6.4800,
        lng: 3.4200,
      },
      {
        name: "Ngozi AC Services",
        email: "ngozi.ac@example.com",
        cat: "AC Repair",
        businessName: "Cool Breeze AC Repairs",
        about: "Stay cool! I fix all models of Air Conditioners rapidly.",
        exp: 5,
        jobs: 65,
        price: 8000,
        lat: 6.5100,
        lng: 3.3900,
      },
    ];

    const proIds: Id<"pros">[] = [];
    const proProfileIds: Id<"profiles">[] = [];

    for (const p of prosData) {
      const profileId = await ctx.db.insert("profiles", {
        userId: "mock_pro_" + Math.random().toString(36).substr(2, 9),
        fullName: p.name,
        email: p.email,
        role: "pro",
        isVerified: true,
        verificationStatus: "verified",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      proProfileIds.push(profileId);

      const proId = await ctx.db.insert("pros", {
        profileId,
        categoryId: categoryIds[p.cat],
        businessName: p.businessName,
        aboutText: p.about,
        rating: 4.8,
        experienceYears: p.exp,
        jobsCompleted: p.jobs,
        basePriceNaira: p.price,
        latitude: p.lat,
        longitude: p.lng,
        isAvailable: true,
        updatedAt: Date.now(),
      });
      proIds.push(proId);

      // We skip actual orderID in mock reviews because creating real orders first is tedious just for the review schema constraint.
      // But wait! review schema enforces orderId: v.id("orders").
      // We must create an order first.
      const mockOrderId = await ctx.db.insert("orders", {
        clientId: clientIds[0],
        proId: proId,
        categoryId: categoryIds[p.cat],
        categoryName: p.cat,
        status: "completed",
        amountNaira: p.price,
        escrowStatus: "released",
        description: "Mock completed job",
        clientLat: p.lat,
        clientLng: p.lng,
        scheduledAt: Date.now() - 86400000 * 5,
        completedAt: Date.now() - 86400000 * 4,
        createdAt: Date.now() - 86400000 * 6,
        updatedAt: Date.now() - 86400000 * 4,
      });

      await ctx.db.insert("reviews", {
        orderId: mockOrderId,
        clientId: clientIds[0],
        proId: proId,
        rating: 5,
        comment: "Excellent work! Highly recommended.",
        createdAt: Date.now() - 86400000,
      });

      const mockOrderId2 = await ctx.db.insert("orders", {
        clientId: clientIds[1],
        proId: proId,
        categoryId: categoryIds[p.cat],
        categoryName: p.cat,
        status: "completed",
        amountNaira: p.price,
        escrowStatus: "released",
        description: "Mock completed job 2",
        clientLat: p.lat,
        clientLng: p.lng,
        scheduledAt: Date.now() - 86400000 * 2,
        completedAt: Date.now() - 86400000 * 1,
        createdAt: Date.now() - 86400000 * 3,
        updatedAt: Date.now() - 86400000 * 1,
      });

      await ctx.db.insert("reviews", {
        orderId: mockOrderId2,
        clientId: clientIds[1],
        proId: proId,
        rating: 4,
        comment: "Good job, but arrived a bit late.",
        createdAt: Date.now() - 172800000,
      });
    }

    // 5. Generate Active Mock Order & Chat
    const timeNow = Date.now();
    const activeOrder = await ctx.db.insert("orders", {
      clientId: clientIds[0],
      proId: proIds[1],
      categoryId: categoryIds["Cleaning"],
      categoryName: "Cleaning",
      status: "pending",
      amountNaira: 10000,
      escrowStatus: "held",
      description: "Deep clean the living room and 2 bedrooms.",
      clientLat: clientData[0].lat,
      clientLng: clientData[0].lng,
      scheduledAt: timeNow + 86400000,
      createdAt: timeNow,
      updatedAt: timeNow,
    });

    const convId = await ctx.db.insert("conversations", {
      orderId: activeOrder,
      clientId: clientIds[0],
      proId: proProfileIds[1], // Amaka Cleaners
      createdAt: timeNow,
      updatedAt: timeNow,
    });

    await ctx.db.insert("messages", {
      conversationId: convId,
      senderId: clientIds[0],
      text: "Hi Amaka, are you available tomorrow by 10 AM?",
      isRead: true,
      createdAt: timeNow - 3600000,
    });

    await ctx.db.insert("messages", {
      conversationId: convId,
      senderId: proProfileIds[1],
      text: "Yes! I can make it by 10 AM. See you then.",
      isRead: false,
      createdAt: timeNow - 1800000,
    });

    return { success: true, message: "Mock data generated successfully." };
  },
});
