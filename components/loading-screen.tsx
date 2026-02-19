"use client";

import { useEffect, useState } from "react";

interface LoadingScreenProps {
    isVisible: boolean;
}

const LOADING_MESSAGES = [
    "Initializing PINBALL.EXE...",
    "Loading PINBALL.DAT...",
    "Parsing table geometry...",
    "Calibrating flippers...",
    "Charging bumpers...",
    "Aligning ramps...",
    "Loading sound effects...",
    "Ready to launch!",
];

export function LoadingScreen({ isVisible }: LoadingScreenProps) {
    const [messageIndex, setMessageIndex] = useState(0);
    const [dots, setDots] = useState("");

    useEffect(() => {
        if (!isVisible) return;

        const messageInterval = setInterval(() => {
            setMessageIndex((prev) =>
                prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev
            );
        }, 600);

        const dotsInterval = setInterval(() => {
            setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
        }, 300);

        return () => {
            clearInterval(messageInterval);
            clearInterval(dotsInterval);
        };
    }, [isVisible]);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
            {/* CRT scanline overlay */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage:
                        "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(0,255,0,0.03) 1px, rgba(0,255,0,0.03) 2px)",
                    backgroundSize: "100% 2px",
                }}
            />

            {/* CRT vignette */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)",
                }}
            />

            {/* Content */}
            <div className="relative z-10 text-center font-mono">
                {/* Windows XP style header */}
                <div className="mb-8">
                    <h1
                        className="text-2xl md:text-4xl font-bold tracking-wider"
                        style={{
                            color: "#00ff88",
                            textShadow: "0 0 10px #00ff88, 0 0 30px #00ff8844",
                        }}
                    >
                        3D PINBALL
                    </h1>
                    <p
                        className="text-sm md:text-base mt-2 tracking-[0.3em] uppercase"
                        style={{
                            color: "#00ccff",
                            textShadow: "0 0 8px #00ccff44",
                        }}
                    >
                        Space Cadet
                    </p>
                </div>

                {/* Loading progress */}
                <div className="space-y-3 max-w-xs mx-auto">
                    {LOADING_MESSAGES.slice(0, messageIndex + 1).map((msg, i) => (
                        <p
                            key={i}
                            className={`text-xs md:text-sm transition-opacity duration-300 ${i === messageIndex ? "opacity-100" : "opacity-40"
                                }`}
                            style={{
                                color: i === messageIndex ? "#00ff88" : "#00ff8866",
                                fontFamily: "monospace",
                            }}
                        >
                            {i === messageIndex ? `> ${msg}${dots}` : `✓ ${msg}`}
                        </p>
                    ))}
                </div>

                {/* Animated bar */}
                <div className="mt-8 mx-auto w-48 h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                            width: `${((messageIndex + 1) / LOADING_MESSAGES.length) * 100}%`,
                            background: "linear-gradient(90deg, #00ff88, #00ccff)",
                            boxShadow: "0 0 10px #00ff88",
                        }}
                    />
                </div>

                {/* Retro copyright */}
                <p
                    className="mt-12 text-xs opacity-30"
                    style={{ color: "#00ff88" }}
                >
                    © Cinematronics / Microsoft 1995
                </p>
            </div>
        </div>
    );
}
