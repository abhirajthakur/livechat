import { query } from "./_generated/server";

export const getConversationsForCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!currentUser) return [];

    const allConversations = await ctx.db.query("conversations").collect();

    const userConversations = await Promise.all(
      allConversations
        .filter((c) => c.participantIds.includes(currentUser._id))
        .map(async (c) => {
          const otherUserId = c.participantIds.find(
            (id) => id !== currentUser._id,
          );
          if (!otherUserId) return null;
          const user = await ctx.db.get(otherUserId);
          if (!user) return null;

          return { conversation: c, user };
        }),
    );

    // Type guard to remove nulls and satisfy TypeScript
    const filtered = userConversations.filter(
      (c): c is NonNullable<typeof c> => c !== null,
    );

    return filtered;
  },
});
