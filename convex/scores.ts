import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const submitScore = mutation({
    args: {
        playerName: v.string(),
        score: v.number(),
        rank: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const id = await ctx.db.insert("scores", {
            playerName: args.playerName.trim().substring(0, 20),
            score: Math.max(0, Math.floor(args.score)),
            rank: args.rank,
            playedAt: Date.now(),
        });
        return id;
    },
});

export const getTopScores = query({
    args: {
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 50;
        const scores = await ctx.db
            .query("scores")
            .withIndex("by_score")
            .order("desc")
            .take(limit);
        return scores;
    },
});

export const getRecentScores = query({
    args: {},
    handler: async (ctx) => {
        const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
        const scores = await ctx.db
            .query("scores")
            .withIndex("by_time")
            .order("desc")
            .filter((q) => q.gte(q.field("playedAt"), oneDayAgo))
            .take(50);
        return scores;
    },
});

export const getPlayerBest = query({
    args: {
        playerName: v.string(),
    },
    handler: async (ctx, args) => {
        const scores = await ctx.db
            .query("scores")
            .withIndex("by_player", (q) => q.eq("playerName", args.playerName))
            .order("desc")
            .take(1);
        return scores[0] ?? null;
    },
});
