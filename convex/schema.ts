import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,
  // ── Service Taxonomy ──
  categories: defineTable({
    title: v.string(),
    icon: v.string(), // e.g., MaterialIcons name
    description: v.string(),
  })
    .index("by_title", ["title"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: [],
    }),

  // ── User Profiles ──
  profiles: defineTable({
    userId: v.string(), // Auth identifier
    fullName: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
    role: v.union(v.literal("client"), v.literal("pro"), v.literal("admin")),
    isVerified: v.boolean(),
    verificationStatus: v.union(
      v.literal("unverified"),
      v.literal("pending"),
      v.literal("verified"),
      v.literal("rejected")
    ),
    // Location fields (Airtasker-style suburb-level)
    suburb: v.optional(v.string()),
    state: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_email", ["email"]),

  // ── Professional Portfolios ──
  pros: defineTable({
    profileId: v.id("profiles"),
    categoryId: v.id("categories"),
    businessName: v.optional(v.string()),
    aboutText: v.optional(v.string()),
    rating: v.number(), // 0-5
    experienceYears: v.number(),
    jobsCompleted: v.number(),
    basePriceNaira: v.number(),
    latitude: v.number(),
    longitude: v.number(),
    isAvailable: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_profileId", ["profileId"])
    .index("by_category", ["categoryId"])
    .index("by_available", ["isAvailable", "categoryId"])
    .index("by_rating", ["rating"])
    .searchIndex("search_business", {
      searchField: "businessName",
      filterFields: ["categoryId", "isAvailable"],
    }),

  // ── Orders ──
  orders: defineTable({
    clientId: v.id("profiles"),
    proId: v.id("pros"),
    categoryId: v.id("categories"),
    categoryName: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    amountNaira: v.number(),
    escrowStatus: v.union(
      v.literal("none"),
      v.literal("held"),
      v.literal("released"),
      v.literal("refunded")
    ),
    description: v.optional(v.string()),
    jobImageStorageId: v.optional(v.id("_storage")),
    address: v.optional(v.string()),
    clientLat: v.number(),
    clientLng: v.number(),
    scheduledAt: v.number(),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_client", ["clientId", "createdAt"])
    .index("by_pro", ["proId", "status"])
    .index("by_status", ["status"]),

  // ── Chat ──
  conversations: defineTable({
    orderId: v.optional(v.id("orders")),
    clientId: v.id("profiles"),
    proId: v.id("profiles"),
    updatedAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_client", ["clientId"])
    .index("by_pro", ["proId"])
    .index("by_order", ["orderId"])
    .index("by_participants", ["clientId", "proId"]),

  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("profiles"),
    text: v.string(),
    attachmentStorageId: v.optional(v.id("_storage")),
    isRead: v.boolean(),
    readAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_conversation", ["conversationId", "createdAt"]),

  // ── Typing Indicators ──
  typingIndicators: defineTable({
    conversationId: v.id("conversations"),
    userId: v.id("profiles"),
    expiresAt: v.number(),
  }).index("by_conversation", ["conversationId"]).index("by_user", ["userId"]),

  // ── Verification Documents ──
  verificationDocuments: defineTable({
    profileId: v.id("profiles"),
    idType: v.string(),
    idNumber: v.string(),
    idPhotoStorageId: v.id("_storage"),
    selfiePhotoStorageId: v.id("_storage"),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected")
    ),
    rejectionReason: v.optional(v.string()),
    reviewedBy: v.optional(v.id("profiles")),
    reviewedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_profile", ["profileId"]).index("by_status", ["status"]),

  // ── GPS Tracking ──
  trackingUpdates: defineTable({
    orderId: v.id("orders"),
    proId: v.id("pros"),
    latitude: v.number(),
    longitude: v.number(),
    heading: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_order", ["orderId", "createdAt"]),

  // ── Reviews ──
  reviews: defineTable({
    orderId: v.id("orders"),
    clientId: v.id("profiles"),
    proId: v.id("pros"),
    rating: v.number(),
    comment: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_order", ["orderId"])
    .index("by_pro", ["proId"]),

  // ── Notifications ──
  notifications: defineTable({
    userId: v.id("profiles"),
    title: v.string(),
    body: v.string(),
    link: v.optional(v.string()),
    isRead: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId", "isRead", "createdAt"]),

  // ── FCM Push Tokens ──
  fcmTokens: defineTable({
    userId: v.id("profiles"),
    token: v.string(),
    deviceInfo: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_token", ["token"]),

  // ── Pro Schedule ──
  scheduleEntries: defineTable({
    proId: v.id("pros"),
    orderId: v.optional(v.id("orders")),
    entryType: v.union(
      v.literal("booked"),
      v.literal("available"),
      v.literal("blocked")
    ),
    title: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    createdAt: v.number(),
  }).index("by_pro", ["proId", "startTime"]),

  // ── Saved Addresses ──
  userAddresses: defineTable({
    profileId: v.id("profiles"),
    label: v.string(),
    streetAddress: v.string(),
    latitude: v.number(),
    longitude: v.number(),
    isDefault: v.boolean(),
    createdAt: v.number(),
  }).index("by_profile", ["profileId"]),

  // ── Payment Methods ──
  paymentMethods: defineTable({
    profileId: v.id("profiles"),
    authorizationCode: v.string(), // Paystack token
    last4: v.string(),
    brand: v.string(),
    isDefault: v.boolean(),
    createdAt: v.number(),
  }).index("by_profile", ["profileId"]),

  // ── Wallets ──
  wallets: defineTable({
    userId: v.id("profiles"),
    balance: v.number(),
    currency: v.string(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  // ── Wallet Transactions ──
  walletTransactions: defineTable({
    walletId: v.id("wallets"),
    type: v.union(v.literal("credit"), v.literal("debit")),
    amount: v.number(),
    description: v.string(),
    reference: v.optional(v.string()),
    orderId: v.optional(v.id("orders")),
    createdAt: v.number(),
  }).index("by_wallet", ["walletId", "createdAt"]),

  // ── Escrow Transactions ──
  escrowTransactions: defineTable({
    orderId: v.id("orders"),
    clientId: v.id("profiles"),
    proId: v.id("profiles"),
    amount: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("held"),
      v.literal("released"),
      v.literal("refunded")
    ),
    paystackRef: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_order", ["orderId"]).index("by_client", ["clientId"]).index("by_pro", ["proId"]),

  // ── Withdrawals ──
  withdrawals: defineTable({
    userId: v.id("profiles"),
    amount: v.number(),
    bankName: v.optional(v.string()),
    accountNumber: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed")
    ),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  }).index("by_user", ["userId", "createdAt"]),

  // ── Disputes ──
  disputes: defineTable({
    orderId: v.id("orders"),
    reporterId: v.id("profiles"),
    reason: v.string(),
    details: v.optional(v.string()),
    status: v.string(),
    createdAt: v.number(),
  }).index("by_order", ["orderId"]),
});
