"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { toggleSound } from "@/lib/wasm-bridge";

export function SettingsDialog() {
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [volume, setVolume] = useState([80]);

    const handleSoundToggle = () => {
        const newState = !soundEnabled;
        setSoundEnabled(newState);
        toggleSound(newState);
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="border-white/10 bg-white/5 hover:bg-white/10 text-gray-300
                     hover:text-white transition-all"
                >
                    ⚙️ Settings
                </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900/95 border-white/10 backdrop-blur-xl text-white max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold tracking-wide"
                        style={{ color: "#00ff88" }}
                    >
                        Settings
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 pt-4">
                    {/* Sound */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-300">
                                Sound Effects
                            </label>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleSoundToggle}
                                className={`border-white/10 text-xs ${soundEnabled
                                    ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                    : "bg-red-500/20 text-red-300 hover:bg-red-500/30"
                                    }`}
                            >
                                {soundEnabled ? "🔊 ON" : "🔇 OFF"}
                            </Button>
                        </div>
                        {soundEnabled && (
                            <Slider
                                value={volume}
                                onValueChange={setVolume}
                                max={100}
                                step={1}
                                className="w-full"
                            />
                        )}
                    </div>

                    {/* Keyboard shortcuts */}
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-300 mb-3">
                            Keyboard Controls
                        </h3>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            {[
                                ["Z", "Left Flipper"],
                                ["/ or C", "Right Flipper"],
                                ["Space", "Launch Ball"],
                                ["X", "Tilt Table"],
                                ["R", "Restart Game"],
                                ["T", "Toggle Sound"],
                                ["F11", "Fullscreen"],
                            ].map(([key, action]) => (
                                <div
                                    key={key}
                                    className="flex items-center gap-2 py-1.5"
                                >
                                    <kbd
                                        className="px-2 py-0.5 rounded text-[10px] font-mono
                               bg-white/10 border border-white/20 text-cyan-300
                               min-w-[40px] text-center"
                                    >
                                        {key}
                                    </kbd>
                                    <span className="text-gray-400">{action}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* About */}
                    <div className="border-t border-white/10 pt-4">
                        <h3 className="text-sm font-medium text-gray-300 mb-2">About</h3>
                        <p className="text-xs text-gray-500 leading-relaxed">
                            3D Pinball: Space Cadet was developed by Cinematronics and
                            published by Microsoft in 1995. Originally bundled with Windows XP,
                            this web version uses the community decompilation by k4zmu2a
                            compiled to WebAssembly via Emscripten.
                        </p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
