"use client";

import { useState, useEffect, useCallback } from "react";
import { getTopScores, getRecentScores, type Score } from "@/lib/score-store";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function formatTimeAgo(timestamp: number): string {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

function formatScore(score: number): string {
    return score.toLocaleString();
}

function ScoreTable({ scores }: { scores: Score[] }) {
    if (scores.length === 0) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="text-gray-500 text-sm text-center">
                    <p className="text-2xl mb-2">🏆</p>
                    <p>No scores yet!</p>
                    <p className="text-xs mt-1 opacity-60">Be the first to play.</p>
                </div>
            </div>
        );
    }

    return (
        <Table>
            <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="text-cyan-400/60 text-xs w-10">#</TableHead>
                    <TableHead className="text-cyan-400/60 text-xs">Player</TableHead>
                    <TableHead className="text-cyan-400/60 text-xs text-right">
                        Score
                    </TableHead>
                    <TableHead className="text-cyan-400/60 text-xs text-right hidden sm:table-cell">
                        When
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {scores.map((score, index) => (
                    <TableRow
                        key={score.id}
                        className="border-white/5 hover:bg-white/5 transition-colors"
                    >
                        <TableCell className="text-gray-500 text-xs font-mono">
                            {index < 3 ? ["🥇", "🥈", "🥉"][index] : index + 1}
                        </TableCell>
                        <TableCell className="font-medium text-sm text-gray-200 truncate max-w-[120px]">
                            {score.playerName}
                        </TableCell>
                        <TableCell
                            className="text-right font-mono text-sm font-bold"
                            style={{ color: "#00ff88" }}
                        >
                            {formatScore(score.score)}
                        </TableCell>
                        <TableCell className="text-right text-xs text-gray-500 hidden sm:table-cell">
                            {formatTimeAgo(score.playedAt)}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

// Global event for score updates
const SCORE_UPDATE_EVENT = "pinball-score-update";

export function notifyScoreUpdate() {
    window.dispatchEvent(new Event(SCORE_UPDATE_EVENT));
}

export function LeaderboardPanel() {
    const [topScores, setTopScores] = useState<Score[]>([]);
    const [recentScores, setRecentScores] = useState<Score[]>([]);

    const refresh = useCallback(() => {
        setTopScores(getTopScores(10));
        setRecentScores(getRecentScores());
    }, []);

    useEffect(() => {
        refresh();
        // Listen for score updates from the submit dialog
        window.addEventListener(SCORE_UPDATE_EVENT, refresh);
        return () => window.removeEventListener(SCORE_UPDATE_EVENT, refresh);
    }, [refresh]);

    return (
        <div className="w-full">
            <h2
                className="text-lg font-bold tracking-wide mb-4 flex items-center gap-2"
                style={{ color: "#00ff88" }}
            >
                <span>🏆</span>
                <span>Leaderboard</span>
            </h2>

            <Tabs defaultValue="top" className="w-full">
                <TabsList className="w-full bg-white/5 border border-white/10">
                    <TabsTrigger
                        value="top"
                        className="flex-1 text-xs data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300"
                    >
                        All-Time
                    </TabsTrigger>
                    <TabsTrigger
                        value="recent"
                        className="flex-1 text-xs data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300"
                    >
                        Today
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="top" className="mt-3">
                    <ScoreTable scores={topScores} />
                </TabsContent>
                <TabsContent value="recent" className="mt-3">
                    <ScoreTable scores={recentScores} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
