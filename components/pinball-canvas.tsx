"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
    initWasmModule,
    loadWasmScript,
    dispatchKey,
    PINBALL_KEYS,
} from "@/lib/wasm-bridge";

interface PinballCanvasProps {
    onReady?: () => void;
    onError?: (error: Error) => void;
    className?: string;
}

export function PinballCanvas({
    onReady,
    onError,
    className = "",
}: PinballCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const loadedRef = useRef(false);

    const handleResize = useCallback(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        // On mobile (< md breakpoint), let CSS handle sizing via --canvas-width
        if (window.innerWidth < 768) {
            canvas.style.width = "";
            canvas.style.height = "";
            return;
        }

        // Desktop: scale the canvas element to fit the container
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;

        const gameAspect = 600 / 416;
        const containerAspect = containerWidth / containerHeight;

        let cssWidth: number, cssHeight: number;
        if (containerAspect > gameAspect) {
            cssHeight = containerHeight;
            cssWidth = cssHeight * gameAspect;
        } else {
            cssWidth = containerWidth;
            cssHeight = cssWidth / gameAspect;
        }

        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
    }, []);

    useEffect(() => {
        if (loadedRef.current) return;
        loadedRef.current = true;

        const canvas = canvasRef.current;
        if (!canvas) return;

        // Initialize Module global
        initWasmModule(canvas, () => {
            setIsLoading(false);
            onReady?.();
        });

        // Load the WASM script
        loadWasmScript().catch((err) => {
            const error = err instanceof Error ? err : new Error(String(err));
            setError(error.message);
            setIsLoading(false);
            onError?.(error);
        });

        // Prevent context menu on canvas
        canvas.addEventListener("contextmenu", (e) => e.preventDefault());

        // Forward ALL game keys to the canvas element.
        // SDL2 via Emscripten may only listen on the canvas, so document-level
        // keypresses won't reach the game unless we explicitly dispatch them.
        const forwardKeyToCanvas = (
            e: KeyboardEvent,
            type: "keydown" | "keyup"
        ) => {
            // Don't capture keys when typing in an input
            const active = document.activeElement;
            if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
                return;
            }

            const key = e.key.toLowerCase();

            // Right flipper: / (native), C (alternative from lrusso)
            if (key === "/" || key === "c") {
                e.preventDefault();
                dispatchKey(
                    canvas,
                    type,
                    PINBALL_KEYS.rightFlipper.key,
                    PINBALL_KEYS.rightFlipper.code,
                    PINBALL_KEYS.rightFlipper.keyCode
                );
            }
            // Left flipper: Z (native)
            else if (key === "z") {
                e.preventDefault();
                dispatchKey(
                    canvas,
                    type,
                    PINBALL_KEYS.leftFlipper.key,
                    PINBALL_KEYS.leftFlipper.code,
                    PINBALL_KEYS.leftFlipper.keyCode
                );
            }
            // Plunger: Space (native)
            else if (key === " ") {
                e.preventDefault();
                dispatchKey(
                    canvas,
                    type,
                    PINBALL_KEYS.plunger.key,
                    PINBALL_KEYS.plunger.code,
                    PINBALL_KEYS.plunger.keyCode
                );
            }
            // Tilt: X (native)
            else if (key === "x") {
                e.preventDefault();
                dispatchKey(
                    canvas,
                    type,
                    PINBALL_KEYS.tilt.key,
                    PINBALL_KEYS.tilt.code,
                    PINBALL_KEYS.tilt.keyCode
                );
            }
            // Restart: R → F2
            else if (key === "r") {
                e.preventDefault();
                dispatchKey(
                    canvas,
                    type,
                    PINBALL_KEYS.restart.key,
                    PINBALL_KEYS.restart.code,
                    PINBALL_KEYS.restart.keyCode
                );
            }
        };

        const handleKeyDown = (e: KeyboardEvent) =>
            forwardKeyToCanvas(e, "keydown");
        const handleKeyUp = (e: KeyboardEvent) =>
            forwardKeyToCanvas(e, "keyup");

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("keyup", handleKeyUp);

        // Initial resize
        handleResize();

        // Listen for resize
        window.addEventListener("resize", handleResize);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("keyup", handleKeyUp);
            window.removeEventListener("resize", handleResize);
        };
    }, [handleResize, onReady, onError]);

    if (error) {
        return (
            <div className="flex items-center justify-center h-full text-red-400 p-8 text-center">
                <div>
                    <p className="text-xl font-bold mb-2">Failed to load game</p>
                    <p className="text-sm opacity-70">{error}</p>
                </div>
            </div>
        );
    }
    const [slidePosition, setSlidePosition] = useState<"left" | "right">("left");

    return (
        <div
            ref={containerRef}
            className={`relative ${className}`}
        >
            {/* 
              Mobile strategy: canvas renders at 160% of container width,
              so the pinball table (left ~60%) fills the screen.
              Overflow is hidden. Arrow buttons slide to reveal score panel.
              Desktop: canvas fits at 100% width, no sliding needed.
            */}
            <div className="relative overflow-hidden md:overflow-visible rounded-inherit">
                <div
                    className="transition-transform duration-300 ease-out md:!transform-none"
                    style={{
                        transform:
                            slidePosition === "right"
                                ? "translateX(-43%)"
                                : "translateX(0)",
                    }}
                >
                    <canvas
                        ref={canvasRef}
                        id="canvas"
                        className={`block transition-opacity duration-500 ${isLoading ? "opacity-0" : "opacity-100"
                            }`}
                        style={{
                            /* Mobile: 160% width makes the table fill the viewport.
                               Desktop (md+): 100% fits naturally. 
                               Media query applied via CSS custom property. */
                            width: "var(--canvas-width, 160%)",
                            height: "auto",
                        }}
                        tabIndex={0}
                        onFocus={() => canvasRef.current?.focus()}
                    />
                </div>

                {/* Slide arrows (mobile only) */}
                {!isLoading && (
                    <>
                        {slidePosition === "left" && (
                            <button
                                onClick={() => setSlidePosition("right")}
                                className="md:hidden absolute right-1 top-1/2 -translate-y-1/2 z-20
                                           w-9 h-20 flex items-center justify-center
                                           bg-black/70 backdrop-blur-sm
                                           border border-cyan-500/30 rounded-l-xl
                                           text-cyan-400 text-xl font-bold
                                           active:bg-cyan-500/30 transition-colors
                                           shadow-[0_0_10px_rgba(0,204,255,0.2)]"
                                aria-label="View score panel"
                            >
                                ›
                            </button>
                        )}
                        {slidePosition === "right" && (
                            <button
                                onClick={() => setSlidePosition("left")}
                                className="md:hidden absolute left-1 top-1/2 -translate-y-1/2 z-20
                                           w-9 h-20 flex items-center justify-center
                                           bg-black/70 backdrop-blur-sm
                                           border border-cyan-500/30 rounded-r-xl
                                           text-cyan-400 text-xl font-bold
                                           active:bg-cyan-500/30 transition-colors
                                           shadow-[0_0_10px_rgba(0,204,255,0.2)]"
                                aria-label="View pinball table"
                            >
                                ‹
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

