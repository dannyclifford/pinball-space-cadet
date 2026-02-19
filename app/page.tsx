"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { LoadingScreen } from "@/components/loading-screen";
import { GameControls } from "@/components/game-controls";
import { SettingsDialog } from "@/components/settings-dialog";
import { LeaderboardPanel } from "@/components/leaderboard-panel";
import { LiveScoreDisplay } from "@/components/live-score-display";

// Dynamic import to prevent SSR of the WASM-dependent canvas
const PinballCanvas = dynamic(
  () =>
    import("@/components/pinball-canvas").then((mod) => ({
      default: mod.PinballCanvas,
    })),
  { ssr: false }
);

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  const handleGameReady = useCallback(() => {
    // Small delay for the loading screen exit animation
    setTimeout(() => setIsLoading(false), 800);
  }, []);

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        {/* Deep space gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 30% 20%, rgba(0,80,120,0.15) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(80,0,120,0.1) 0%, transparent 50%), linear-gradient(180deg, #050510 0%, #0a0a1a 50%, #050510 100%)",
          }}
        />
        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,255,136,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <LoadingScreen isVisible={isLoading} />

      {/* Main layout */}
      <div
        className={`transition-opacity duration-500 ${isLoading ? "opacity-0" : "opacity-100"
          }`}
      >
        {/* Header */}
        <header className="relative z-10 flex items-center justify-between px-4 md:px-8 py-4">
          <div>
            <h1
              className="text-lg md:text-2xl font-bold tracking-wider"
              style={{
                color: "#00ff88",
                textShadow: "0 0 10px rgba(0,255,136,0.3)",
              }}
            >
              3D PINBALL
            </h1>
            <p
              className="text-[10px] md:text-xs tracking-[0.3em] uppercase"
              style={{ color: "#00ccff88" }}
            >
              Space Cadet
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SettingsDialog />
          </div>
        </header>

        {/* Game + Sidebar layout */}
        <div className="flex flex-col lg:flex-row gap-4 md:gap-6 px-2 md:px-8 pb-8">
          {/* Game canvas area */}
          <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden">
            <div
              className="relative w-full rounded-2xl overflow-hidden"
              style={{
                boxShadow:
                  "0 0 30px rgba(0,255,136,0.1), 0 0 60px rgba(0,204,255,0.05), inset 0 0 30px rgba(0,0,0,0.5)",
                border: "1px solid rgba(0,255,136,0.15)",
                background: "rgba(0,0,0,0.6)",
              }}
            >
              {/* Glassmorphism border glow */}
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(0,255,136,0.05) 0%, transparent 50%, rgba(0,204,255,0.05) 100%)",
                }}
              />
              <PinballCanvas
                onReady={handleGameReady}
                className="w-full aspect-[600/416]"
              />
            </div>
          </div>

          {/* Sidebar */}
          <aside
            className="w-full lg:w-80 shrink-0 rounded-2xl p-4 md:p-6"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              backdropFilter: "blur(12px)",
            }}
          >
            {/* Live score from WASM memory */}
            <LiveScoreDisplay />

            <div className="my-4 border-t border-white/5" />

            <LeaderboardPanel />

            {/* Controls hint (desktop only) */}
            <div className="hidden md:block mt-6 pt-6 border-t border-white/5">
              <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-3">
                Quick Controls
              </h3>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  ["Z", "Left"],
                  ["/ C", "Right"],
                  ["Space", "Launch"],
                  ["R", "Restart"],
                ].map(([key, label]) => (
                  <div
                    key={key}
                    className="flex items-center gap-1.5 text-gray-600"
                  >
                    <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/5 border border-white/10 text-gray-500">
                      {key}
                    </kbd>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="text-center py-4 text-xs text-gray-700">
          <p>
            Original game by Cinematronics / Microsoft (1995) · Decompilation
            by{" "}
            <a
              href="https://github.com/k4zmu2a/SpaceCadetPinball"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-700 hover:text-cyan-500 transition-colors"
            >
              k4zmu2a
            </a>{" "}
            · WASM port by{" "}
            <a
              href="https://github.com/alula/SpaceCadetPinball"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-700 hover:text-cyan-500 transition-colors"
            >
              alula
            </a>
          </p>
        </footer>
      </div>

      {/* Mobile touch controls */}
      <GameControls />
    </main>
  );
}
