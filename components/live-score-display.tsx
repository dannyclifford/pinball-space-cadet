"use client";

import { useEffect, useState, useRef } from "react";
import { readHighScores, type HighScoreEntry } from "@/lib/wasm-bridge";
import { submitScore, getTopScores } from "@/lib/score-store";
import { notifyScoreUpdate } from "@/components/leaderboard-panel";

export function LiveScoreDisplay() {
    const [wasmHighScores, setWasmHighScores] = useState<HighScoreEntry[]>([]);
    const syncedScoresRef = useRef<Set<string>>(new Set());

    // Pre-fill synced set with existing localStorage scores to avoid duplicates
    useEffect(() => {
        const allScores = getTopScores(100);
        for (const s of allScores) {
            syncedScoresRef.current.add(`${s.playerName}:${s.score}`);
        }
    }, []);

    // Poll WASM memory for high score table (static memory — reliable)
    useEffect(() => {
        const interval = setInterval(() => {
            const wasmScores = readHighScores();
            if (wasmScores.length > 0) {
                setWasmHighScores(wasmScores);
            }

            // Auto-sync new high scores to localStorage
            for (const entry of wasmScores) {
                const key = `${entry.name}:${entry.score}`;
                if (!syncedScoresRef.current.has(key)) {
                    syncedScoresRef.current.add(key);
                    submitScore(entry.name, entry.score);
                    notifyScoreUpdate();
                }
            }
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    if (wasmHighScores.length === 0) return null;

    return (
        <div className="pt-1">
            <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                In-Game High Scores
            </h3>
            <div className="space-y-1">
                {wasmHighScores.map((entry) => (
                    <div
                        key={`${entry.rank}-${entry.name}`}
                        className="flex items-center justify-between text-xs"
                    >
                        <span className="text-gray-400 truncate max-w-[120px]">
                            {entry.rank === 0
                                ? "🥇"
                                : entry.rank === 1
                                    ? "🥈"
                                    : entry.rank === 2
                                        ? "🥉"
                                        : `#${entry.rank + 1}`}{" "}
                            {entry.name}
                        </span>
                        <span
                            className="font-mono font-bold"
                            style={{ color: "#00ff88" }}
                        >
                            {entry.score.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
            <p className="text-[10px] text-gray-600 mt-1.5">
                ✓ Auto-synced to leaderboard
            </p>
        </div>
    );
}
