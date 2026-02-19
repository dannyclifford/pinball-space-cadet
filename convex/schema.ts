import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    scores: defineTable({
        playerName: v.string(),
        score: v.number(),
        rank: v.optional(v.string()),
        playedAt: v.number(),
    })
        .index("by_score", ["score"])
        .index("by_player", ["playerName"])
        .index("by_time", ["playedAt"]),
});
