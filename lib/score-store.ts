"use client";

/**
 * Local score store — persists high scores to localStorage.
 * Can be upgraded to Convex later for global leaderboard.
 */

export interface Score {
    id: string;
    playerName: string;
    score: number;
    rank?: string;
    playedAt: number;
}

const STORAGE_KEY = "pinball-space-cadet-scores";

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getScores(): Score[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        return JSON.parse(raw) as Score[];
    } catch {
        return [];
    }
}

function saveScores(scores: Score[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    } catch {
        // localStorage full or unavailable
    }
}

export function submitScore(playerName: string, score: number, rank?: string): Score {
    const newScore: Score = {
        id: generateId(),
        playerName: playerName.trim().substring(0, 20),
        score: Math.max(0, Math.floor(score)),
        rank,
        playedAt: Date.now(),
    };

    const scores = getScores();
    scores.push(newScore);
    // Keep top 100 scores
    scores.sort((a, b) => b.score - a.score);
    saveScores(scores.slice(0, 100));

    return newScore;
}

export function getTopScores(limit = 50): Score[] {
    return getScores()
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}

export function getRecentScores(): Score[] {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return getScores()
        .filter((s) => s.playedAt >= oneDayAgo)
        .sort((a, b) => b.score - a.score)
        .slice(0, 50);
}

export function clearScores(): void {
    localStorage.removeItem(STORAGE_KEY);
}
