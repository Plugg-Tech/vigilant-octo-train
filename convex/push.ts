import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

export const sendNotification = action({
  args: {
    userId: v.id("profiles"),
    title: v.string(),
    body: v.string(),
    data: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    // 1. Fetch the tokens for the user using the internal query
    const tokens = await ctx.runQuery(internal.notifications.getUserTokens, { 
      userId: args.userId 
    });
    
    if (!tokens || tokens.length === 0) {
      console.log(`No push tokens found for user ${args.userId}`);
      return;
    }

    // 2. Prepare the Expo Push Notification messages
    const messages = tokens.map((t) => ({
      to: t.token,
      sound: "default",
      title: args.title,
      body: args.body,
      data: args.data || {},
    }));

    // 3. Send using fetch
    try {
      const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messages),
      });

      const receipt = await response.json();
      console.log("Expo Push Receipt:", receipt);
    } catch (error) {
      console.error("Failed to send Expo push:", error);
    }
  },
});
