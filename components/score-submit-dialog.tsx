"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function ScoreSubmitDialog() {
    const [open, setOpen] = useState(false);
    const [playerName, setPlayerName] = useState("");
    const [score, setScore] = useState("");

    const submitScore = useMutation(api.scores.submitScore);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!playerName.trim() || !score) return;

        const scoreNum = parseInt(score, 10);
        if (isNaN(scoreNum) || scoreNum < 0) {
            toast.error("Please enter a valid score");
            return;
        }

        try {
            await submitScore({
                playerName: playerName.trim(),
                score: scoreNum,
            });
            toast.success("Score submitted! 🎉");
            setOpen(false);
            setScore("");
        } catch {
            toast.error("Failed to submit score. Try again.");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="border-fuchsia-500/30 bg-fuchsia-500/10 hover:bg-fuchsia-500/20
                     text-fuchsia-300 hover:text-fuchsia-200 transition-all"
                >
                    🏆 Submit Score
                </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900/95 border-white/10 backdrop-blur-xl text-white max-w-sm">
                <DialogHeader>
                    <DialogTitle
                        className="text-xl font-bold tracking-wide"
                        style={{ color: "#00ff88" }}
                    >
                        Submit Your Score
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Player Name</label>
                        <Input
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            placeholder="Space Cadet"
                            maxLength={20}
                            className="bg-white/5 border-white/10 text-white placeholder:text-gray-600
                         focus:border-cyan-400/50 focus:ring-cyan-400/20"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Final Score</label>
                        <Input
                            type="number"
                            value={score}
                            onChange={(e) => setScore(e.target.value)}
                            placeholder="0"
                            min={0}
                            className="bg-white/5 border-white/10 text-white placeholder:text-gray-600
                         focus:border-cyan-400/50 focus:ring-cyan-400/20 font-mono text-lg"
                            style={{ color: "#00ff88" }}
                            required
                        />
                        <p className="text-xs text-gray-600">
                            Enter the score shown at the top of the game table
                        </p>
                    </div>
                    <Button
                        type="submit"
                        disabled={!playerName.trim() || !score}
                        className="w-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 
                       hover:from-cyan-400 hover:to-fuchsia-400 
                       text-white font-bold tracking-wide
                       disabled:opacity-40"
                    >
                        Submit Score
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
