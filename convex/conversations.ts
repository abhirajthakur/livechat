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
  args: { userA: v.id("users"), userB: v.id("users") },
  handler: async (ctx, args) => {
    const key = getConversationKey(args.userA, args.userB);
    return await ctx.db
      .query("conversations")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
  },
});

export const getOrCreateConversation = mutation({
  args: { userA: v.id("users"), userB: v.id("users") },
  handler: async (ctx, args) => {
    const key = getConversationKey(args.userA, args.userB);
    const existing = await ctx.db
      .query("conversations")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    if (existing) return existing._id;
    return await ctx.db.insert("conversations", {
      key,
      participantIds: sortParticipants(args.userA, args.userB),
      lastMessageText: "",
      lastMessageAt: Date.now(),
    });
  },
});

export const getConversationsForCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) return [];

    const allConversations = await ctx.db.query("conversations").collect();
    const results = await Promise.all(
      allConversations
        .filter((c) => c.participantIds.includes(currentUser._id))
        .map(async (c) => {
          const otherUserId = c.participantIds.find(
            (id) => id !== currentUser._id,
          );
          if (!otherUserId) return null;
          const otherUser = await ctx.db.get(otherUserId);
          if (!otherUser) return null;
          return { conversation: c, otherUser };
        }),
    );
    return results.filter((c): c is NonNullable<typeof c> => c !== null);
  },
});

export const markAsRead = mutation({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) return;
    const existing = await ctx.db
      .query("readReceipts")
      .withIndex("by_conversation_user", (q) =>
        q.eq("conversationId", args.conversationId).eq("userId", user._id),
      )
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { lastReadAt: Date.now() });
    } else {
      await ctx.db.insert("readReceipts", {
        conversationId: args.conversationId,
        userId: user._id,
        lastReadAt: Date.now(),
      });
    }
  },
});

export const getUnreadCountsForUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const receipts = await ctx.db
      .query("readReceipts")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    const receiptMap = Object.fromEntries(
      receipts.map((r) => [r.conversationId, r.lastReadAt]),
    );
    const allConversations = await ctx.db.query("conversations").collect();
    const myConversations = allConversations.filter((c) =>
      c.participantIds.includes(args.userId),
    );
    const counts: Record<string, number> = {};
    await Promise.all(
      myConversations.map(async (convo) => {
        const lastReadAt = receiptMap[convo._id] ?? 0;
        const unread = await ctx.db
          .query("messages")
          .withIndex("by_conversation_createdAt", (q) =>
            q.eq("conversationId", convo._id).gt("createdAt", lastReadAt),
          )
          .collect();
        counts[convo._id] = unread.filter(
          (m) => m.senderId !== args.userId,
        ).length;
      }),
    );
    return counts;
  },
});
