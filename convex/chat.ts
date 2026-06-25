import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

export const getConversations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!profile) return [];

    const asClient = await ctx.db
      .query("conversations")
      .withIndex("by_client", (q) => q.eq("clientId", profile._id))
      .collect();

    const asPro = await ctx.db
      .query("conversations")
      .withIndex("by_pro", (q) => q.eq("proId", profile._id))
      .collect();

    const allConversations = [...asClient, ...asPro];

    return await Promise.all(
      allConversations.map(async (conv) => {
        const lastMsg = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) =>
            q.eq("conversationId", conv._id)
          )
          .order("desc")
          .first();

        const otherId = conv.clientId === profile._id ? conv.proId : conv.clientId;
        const otherProfile = await ctx.db.get(otherId);

        const unreadCount = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) =>
            q.eq("conversationId", conv._id)
          )
          .filter((q) => q.and(q.eq(q.field("isRead"), false), q.neq(q.field("senderId"), profile._id)))
          .collect();

        return {
          conversation: conv,
          otherProfile,
          lastMessage: lastMsg?.text ?? "",
          updatedAt: lastMsg?.createdAt ?? conv.updatedAt,
          unreadCount: unreadCount.length,
        };
      })
    );
  },
});

export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!profile) return [];

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) return [];

    if (conversation.clientId !== profile._id && conversation.proId !== profile._id) {
      return [];
    }

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .order("asc")
      .collect();

    const otherId = conversation.clientId === profile._id ? conversation.proId : conversation.clientId;
    const otherProfile = await ctx.db.get(otherId);

    const typingIndicator = await ctx.db
      .query("typingIndicators")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .filter((q) => q.and(q.neq(q.field("userId"), profile._id), q.gt(q.field("expiresAt"), Date.now())))
      .first();

    return {
      messages,
      otherProfile,
      isTyping: !!typingIndicator,
    };
  },
});

export const createConversation = mutation({
  args: {
    proId: v.id("pros"),
    orderId: v.optional(v.id("orders")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const pro = await ctx.db.get(args.proId);
    if (!pro) throw new Error("Pro not found");

    const proProfile = await ctx.db.get(pro.profileId);
    if (!proProfile) throw new Error("Pro profile not found");

    const existing = await ctx.db
      .query("conversations")
      .withIndex("by_participants", (q) =>
        q.eq("clientId", profile._id).eq("proId", proProfile._id)
      )
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("conversations", {
      clientId: profile._id,
      proId: proProfile._id,
      orderId: args.orderId,
      updatedAt: Date.now(),
      createdAt: Date.now(),
    });
  },
});

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    text: v.string(),
    attachmentStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!profile) throw new Error("Profile not found");

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) throw new Error("Conversation not found");

    if (conversation.clientId !== profile._id && conversation.proId !== profile._id) {
      throw new Error("Not authorized to send messages in this conversation");
    }

    const trimmedText = args.text.trim();
    if (trimmedText.length === 0 && !args.attachmentStorageId) throw new Error("Message cannot be empty");
    if (trimmedText.length > 5000) throw new Error("Message too long (max 5000 characters)");

    await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: profile._id,
      text: trimmedText,
      attachmentStorageId: args.attachmentStorageId,
      isRead: false,
      createdAt: Date.now(),
    });

    await ctx.db.patch(args.conversationId, { updatedAt: Date.now() });

    const otherId = conversation.clientId === profile._id ? conversation.proId : conversation.clientId;
    const otherProfile = await ctx.db.get(otherId);

    if (otherProfile) {
      const previewText = trimmedText.length > 100 ? trimmedText.substring(0, 100) + "..." : trimmedText;
      const title = "New Message";
      const body = `${profile.fullName || "Someone"}: ${previewText || "Sent an image"}`;
      await ctx.db.insert("notifications", {
        userId: otherId,
        title,
        body,
        link: `/(screens)/chat/${args.conversationId}`,
        isRead: false,
        createdAt: Date.now(),
      });
      await ctx.scheduler.runAfter(0, api.push.sendNotification, {
        userId: otherId,
        title,
        body,
        data: { conversationId: args.conversationId, type: "new_message" },
      });
    }
  },
});

export const markMessagesRead = mutation({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!profile) throw new Error("Profile not found");

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) throw new Error("Conversation not found");

    if (conversation.clientId !== profile._id && conversation.proId !== profile._id) {
      throw new Error("Not authorized");
    }

    const unreadMessages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .filter((q) => q.and(q.eq(q.field("isRead"), false), q.neq(q.field("senderId"), profile._id)))
      .collect();

    for (const msg of unreadMessages) {
      await ctx.db.patch(msg._id, { isRead: true, readAt: Date.now() });
    }
  },
});

export const setTypingIndicator = mutation({
  args: {
    conversationId: v.id("conversations"),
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
      .query("typingIndicators")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        expiresAt: Date.now() + 5000,
      });
    } else {
      await ctx.db.insert("typingIndicators", {
        conversationId: args.conversationId,
        userId: profile._id,
        expiresAt: Date.now() + 5000,
      });
    }
  },
});
