"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LeaderboardPanel } from "@/components/leaderboard-panel";

export default function LeaderboardPage() {
    return (
        <main className="min-h-screen">
            {/* Background */}
            <div className="fixed inset-0 -z-10">
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "radial-gradient(ellipse at 30% 20%, rgba(0,80,120,0.15) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(80,0,120,0.1) 0%, transparent 50%), linear-gradient(180deg, #050510 0%, #0a0a1a 50%, #050510 100%)",
                    }}
                />
            </div>

            <div className="max-w-2xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1
                            className="text-2xl md:text-3xl font-bold tracking-wider"
                            style={{
                                color: "#00ff88",
                                textShadow: "0 0 10px rgba(0,255,136,0.3)",
                            }}
                        >
                            🏆 Leaderboard
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            High Scores — 3D Pinball: Space Cadet
                        </p>
                    </div>
                    <Link href="/">
                        <Button
                            variant="outline"
                            className="border-white/10 bg-white/5 hover:bg-white/10 text-gray-300"
                        >
                            ← Play Game
                        </Button>
                    </Link>
                </div>

                {/* Full leaderboard */}
                <div
                    className="rounded-2xl p-6"
                    style={{
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        backdropFilter: "blur(12px)",
                    }}
                >
                    <LeaderboardPanel />
                </div>
            </div>
        </main>
    );
}
