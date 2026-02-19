"use client";

import { useCallback, useRef } from "react";
import { dispatchKey, PINBALL_KEYS } from "@/lib/wasm-bridge";

export function GameControls() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const getCanvas = useCallback(() => {
        if (!canvasRef.current) {
            canvasRef.current = document.getElementById(
                "canvas"
            ) as HTMLCanvasElement;
        }
        return canvasRef.current;
    }, []);

    const handleTouchStart = useCallback(
        (key: (typeof PINBALL_KEYS)[keyof typeof PINBALL_KEYS]) => {
            const canvas = getCanvas();
            if (canvas) {
                dispatchKey(canvas, "keydown", key.key, key.code, key.keyCode);
            }
        },
        [getCanvas]
    );

    const handleTouchEnd = useCallback(
        (key: (typeof PINBALL_KEYS)[keyof typeof PINBALL_KEYS]) => {
            const canvas = getCanvas();
            if (canvas) {
                dispatchKey(canvas, "keyup", key.key, key.code, key.keyCode);
            }
        },
        [getCanvas]
    );

    return (
        <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden pointer-events-none">
            {/* Left flipper */}
            <button
                className="pointer-events-auto absolute bottom-4 left-4 w-20 h-20 rounded-full
                   bg-cyan-500/20 border-2 border-cyan-400/40 backdrop-blur-sm
                   active:bg-cyan-500/40 active:scale-95 transition-all
                   flex items-center justify-center text-cyan-300 font-bold text-lg
                   select-none touch-none"
                onTouchStart={(e) => {
                    e.preventDefault();
                    handleTouchStart(PINBALL_KEYS.leftFlipper);
                }}
                onTouchEnd={(e) => {
                    e.preventDefault();
                    handleTouchEnd(PINBALL_KEYS.leftFlipper);
                }}
                onMouseDown={() => handleTouchStart(PINBALL_KEYS.leftFlipper)}
                onMouseUp={() => handleTouchEnd(PINBALL_KEYS.leftFlipper)}
                aria-label="Left flipper"
            >
                ◀
            </button>

            {/* Right flipper */}
            <button
                className="pointer-events-auto absolute bottom-4 right-4 w-20 h-20 rounded-full
                   bg-cyan-500/20 border-2 border-cyan-400/40 backdrop-blur-sm
                   active:bg-cyan-500/40 active:scale-95 transition-all
                   flex items-center justify-center text-cyan-300 font-bold text-lg
                   select-none touch-none"
                onTouchStart={(e) => {
                    e.preventDefault();
                    handleTouchStart(PINBALL_KEYS.rightFlipper);
                }}
                onTouchEnd={(e) => {
                    e.preventDefault();
                    handleTouchEnd(PINBALL_KEYS.rightFlipper);
                }}
                onMouseDown={() => handleTouchStart(PINBALL_KEYS.rightFlipper)}
                onMouseUp={() => handleTouchEnd(PINBALL_KEYS.rightFlipper)}
                aria-label="Right flipper"
            >
                ▶
            </button>

            {/* Plunger */}
            <button
                className="pointer-events-auto absolute bottom-28 right-4 w-16 h-24 rounded-xl
                   bg-magenta-500/20 border-2 border-fuchsia-400/40 backdrop-blur-sm
                   active:bg-fuchsia-500/40 active:scale-95 transition-all
                   flex items-center justify-center text-fuchsia-300 font-bold text-sm
                   select-none touch-none"
                onTouchStart={(e) => {
                    e.preventDefault();
                    handleTouchStart(PINBALL_KEYS.plunger);
                }}
                onTouchEnd={(e) => {
                    e.preventDefault();
                    handleTouchEnd(PINBALL_KEYS.plunger);
                }}
                onMouseDown={() => handleTouchStart(PINBALL_KEYS.plunger)}
                onMouseUp={() => handleTouchEnd(PINBALL_KEYS.plunger)}
                aria-label="Launch ball"
            >
                ▲
                <span className="absolute -top-6 text-[10px] text-fuchsia-400/60">
                    LAUNCH
                </span>
            </button>
        </div>
    );
}
