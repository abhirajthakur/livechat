import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";

function sortParticipants(a: Id<"users">, b: Id<"users">): Id<"users">[] {
  return [a, b].sort();
}

function getConversationKey(a: Id<"users">, b: Id<"users">) {
  return [a, b].sort().join("_");
}

export const getConversation = query({
  args: {
    userA: v.id("users"),
    userB: v.id("users"),
  },
  handler: async (ctx, args) => {
    const key = getConversationKey(args.userA, args.userB);

    return await ctx.db
      .query("conversations")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
  },
});

export const getMessages = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_conversation_createdAt", (q) =>
        q.eq("conversationId", args.conversationId),
      )
      .collect();
  },
});

export const sendMessage = mutation({
  args: {
    senderId: v.id("users"),
    receiverId: v.id("users"),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const key = getConversationKey(args.senderId, args.receiverId);

    let conversation = await ctx.db
      .query("conversations")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();

    if (!conversation) {
      const id = await ctx.db.insert("conversations", {
        key,
        participantIds: sortParticipants(args.senderId, args.receiverId),
        lastMessageText: args.body,
        lastMessageAt: now,
      });

      conversation = await ctx.db.get(id);

      if (!conversation) {
        throw new Error("Failed to create conversation");
      }
    }

    await ctx.db.insert("messages", {
      conversationId: conversation._id,
      senderId: args.senderId,
      body: args.body,
      createdAt: now,
    });

    await ctx.db.patch(conversation._id, {
      lastMessageText: args.body,
      lastMessageAt: now,
    });

    return conversation._id;
  },
});
