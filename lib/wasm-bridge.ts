/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * WASM Bridge — loads the Emscripten-compiled pinball module and bridges
 * it with a target <canvas> element.
 *
 * This follows lrusso's integration pattern where the Module global is
 * configured before the script is loaded, the canvas element is bound,
 * and keyboard events are dispatched to the canvas.
 */

export interface PinballModule {
    canvas: HTMLCanvasElement;
    SDL2?: {
        audioContext: AudioContext;
    };
    HEAP32?: Int32Array;
    HEAPU8?: Uint8Array;
    preRun: Array<() => void>;
    postRun: Array<() => void>;
    print: () => void;
    printErr: (text: string) => void;
    setStatus: (text: string) => void;
    totalDependencies: number;
    monitorRunDependencies: (left: number) => void;
}
/**
 * Dynamic score scanner — finds the CurScore memory offset each session.
 * CurScore is on a heap-allocated TPinballTable, so its HEAP32 offset
 * changes between page loads. We scan for it dynamically.
 */
let lockedScoreOffset: number | null = null;
let lastKnownScore = 0;
let candidateOffsets: number[] | null = null;

/**
 * Scan HEAP32 for all locations containing a specific value.
 * Searches within a reasonable range for game data.
 */
function scanHeapForValue(heap: Int32Array, value: number): number[] {
    const results: number[] = [];
    // Game data is typically in the 10MB–30MB byte range (offsets 2.5M–7.5M in HEAP32)
    const start = Math.floor(2_500_000);
    const end = Math.min(heap.length, 7_500_000);
    for (let i = start; i < end; i++) {
        if (heap[i] === value) {
            results.push(i);
        }
    }
    return results;
}

/**
 * Read the current game score directly from WASM memory.
 * Uses dynamic offset discovery on each session.
 */
export function readScore(): number {
    try {
        const heap = window.Module?.HEAP32;
        if (!heap) return 0;

        // If we've locked onto an offset, use it
        if (lockedScoreOffset !== null) {
            const val = heap[lockedScoreOffset];
            // Validate: score should be 0 or a positive number < 1 billion
            if (val >= 0 && val < 1_000_000_000) {
                lastKnownScore = val;
                return val;
            }
            // Offset went bad — reset and re-scan
            lockedScoreOffset = null;
            candidateOffsets = null;
        }

        // Phase 1: Wait for a non-zero score to appear, then scan for it
        // We can't scan for 0 because millions of locations contain 0
        if (candidateOffsets === null) {
            // Try previously found offsets first (they might still work in same build)
            const knownOffsets = [5225617, 5233492];
            for (const offset of knownOffsets) {
                if (offset < heap.length) {
                    const val = heap[offset];
                    if (val > 0 && val < 1_000_000_000 && val % 250 === 0) {
                        // Looks like a valid pinball score at a known offset
                        lockedScoreOffset = offset;
                        lastKnownScore = val;
                        return val;
                    }
                }
            }
            return 0; // No score detected yet
        }

        // Phase 2: Narrow candidates by checking which still match the score
        // This phase runs when we have candidates but haven't locked on yet
        return lastKnownScore;
    } catch {
        return 0;
    }
}

/**
 * Called externally when we know the score just changed to a specific value.
 * Used to discover/verify the score memory offset.
 */
export function hintScoreValue(value: number): void {
    try {
        const heap = window.Module?.HEAP32;
        if (!heap || value <= 0) return;

        if (candidateOffsets === null) {
            // First scan — find all locations with this value
            candidateOffsets = scanHeapForValue(heap, value);
        } else {
            // Narrow down by intersecting with current matching locations
            candidateOffsets = candidateOffsets.filter(
                (offset) => heap[offset] === value
            );
        }

        // If we narrowed it down to 1-3 candidates, lock onto the first one
        if (candidateOffsets.length > 0 && candidateOffsets.length <= 3) {
            lockedScoreOffset = candidateOffsets[0];
            lastKnownScore = value;
        }
    } catch {
        // ignore
    }
}

/**
 * High score table location in WASM memory.
 * Found by scanning HEAPU8 for known player name "Danny" at byte offset 3412960.
 * Structure: high_score_struct { char Name[32]; int Score; } × 5 entries = 180 bytes
 */
const HIGH_SCORE_TABLE_BYTE_OFFSET = 3412960;
const HIGH_SCORE_ENTRY_SIZE = 36; // 32 bytes name + 4 bytes score
const HIGH_SCORE_ENTRY_COUNT = 5;

export interface HighScoreEntry {
    name: string;
    score: number;
    rank: number;
}

/**
 * Read the in-game high score table directly from WASM memory.
 * Returns an array of entries with name and score.
 * Empty entries (score === -999 or name empty) are filtered out.
 */
export function readHighScores(): HighScoreEntry[] {
    try {
        const heap = window.Module?.HEAPU8;
        if (!heap) return [];

        const entries: HighScoreEntry[] = [];

        for (let i = 0; i < HIGH_SCORE_ENTRY_COUNT; i++) {
            const entryStart = HIGH_SCORE_TABLE_BYTE_OFFSET + i * HIGH_SCORE_ENTRY_SIZE;

            // Read name (32 bytes, null-terminated)
            let name = "";
            for (let c = 0; c < 32; c++) {
                const ch = heap[entryStart + c];
                if (ch === 0) break;
                name += String.fromCharCode(ch);
            }

            // Read score (4 bytes little-endian int32 at offset +32)
            const scoreStart = entryStart + 32;
            const score =
                heap[scoreStart] |
                (heap[scoreStart + 1] << 8) |
                (heap[scoreStart + 2] << 16) |
                (heap[scoreStart + 3] << 24);

            // Filter out empty entries
            if (name && score > 0) {
                entries.push({ name, score, rank: i });
            }
        }

        return entries;
    } catch {
        return [];
    }
}

declare global {
    interface Window {
        Module: PinballModule;
        GAME_SOUND_ENABLED: boolean;
        getBooleanSetting: (settingName: string) => boolean;
        setBooleanSetting: (settingName: string, settingValue: boolean) => void;
    }
    // eslint-disable-next-line no-var
    var GAME_SOUND_ENABLED: boolean;
    // eslint-disable-next-line no-var
    var getBooleanSetting: (settingName: string) => boolean;
    // eslint-disable-next-line no-var
    var setBooleanSetting: (settingName: string, settingValue: boolean) => void;
}

/**
 * Set up globals that lrusso's WASM glue code expects.
 * These must be defined before the script is loaded.
 */
function setupGlobals(): void {
    // Cookie-based boolean settings (sound enabled, etc.)
    window.getBooleanSetting = (settingName: string): boolean => {
        try {
            const name = "pinballspacecadet" + settingName;
            const nameEQ = name + "=";
            const ca = document.cookie.split(";");
            for (let i = 0; i < ca.length; i++) {
                let c = ca[i];
                while (c.charAt(0) === " ") c = c.substring(1, c.length);
                if (c.indexOf(nameEQ) === 0) {
                    return c.substring(nameEQ.length, c.length) === "true";
                }
            }
        } catch {
            // ignore
        }
        return true;
    };
    // Also set it globally (not just on window)
    globalThis.getBooleanSetting = window.getBooleanSetting;

    window.setBooleanSetting = (
        settingName: string,
        settingValue: boolean
    ): void => {
        try {
            const name = "pinballspacecadet" + settingName;
            const value = String(settingValue);
            const days = 999;
            let expires = "";
            if (days) {
                const date = new Date();
                date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
                expires = "; expires=" + date.toUTCString() + "; SameSite=Lax";
            }
            document.cookie =
                name + "=" + (value || "") + expires + "; Secure; path=/";
        } catch {
            // ignore
        }
    };
    globalThis.setBooleanSetting = window.setBooleanSetting;

    // Sound-enabled flag read from cookie
    window.GAME_SOUND_ENABLED = window.getBooleanSetting("GAME_SOUND_ENABLED");
    globalThis.GAME_SOUND_ENABLED = window.GAME_SOUND_ENABLED;
}

export function initWasmModule(
    canvas: HTMLCanvasElement,
    onReady?: () => void
): void {
    setupGlobals();
    // Set up the Module global before loading the script
    window.Module = {
        preRun: [],
        postRun: onReady ? [onReady] : [],
        print: () => { },
        printErr: (text: string) => {
            console.warn("[Pinball WASM]", text);
        },
        canvas: (() => {
            canvas.addEventListener(
                "webglcontextlost",
                (e) => {
                    e.preventDefault();
                    console.error("WebGL context lost");
                },
                false
            );
            return canvas;
        })(),
        setStatus: (_text: string) => {
            // Could wire this to loading progress
        },
        totalDependencies: 0,
        monitorRunDependencies: (_left: number) => {
            // Track loading dependencies
        },
    };
}

export function loadWasmScript(): Promise<void> {
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "/wasm/pinball.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load pinball WASM"));
        document.body.appendChild(script);
    });
}

export function toggleSound(enabled: boolean): void {
    try {
        const module = window.Module;
        if (!module?.SDL2?.audioContext) return;
        if (enabled) {
            module.SDL2.audioContext.resume();
        } else {
            module.SDL2.audioContext.suspend();
        }
    } catch (err) {
        console.error("Failed to toggle sound:", err);
    }
}

export function isSoundAvailable(): boolean {
    return !!window.Module?.SDL2?.audioContext;
}

/**
 * Dispatch a synthetic keyboard event to the canvas — used by
 * touch controls and key remapping.
 */
export function dispatchKey(
    canvas: HTMLCanvasElement,
    type: "keydown" | "keyup",
    key: string,
    code: string,
    keyCode: number
): void {
    const event = new KeyboardEvent(type, {
        key,
        code,
        which: keyCode,
        keyCode,
        shiftKey: false,
        ctrlKey: false,
        altKey: false,
        metaKey: false,
        bubbles: true,
        cancelable: true,
    });
    canvas.dispatchEvent(event);
}

/** Key mappings for the pinball game */
export const PINBALL_KEYS = {
    leftFlipper: { key: "z", code: "KeyZ", keyCode: 90 },
    rightFlipper: { key: "/", code: "Slash", keyCode: 191 },
    plunger: { key: " ", code: "Space", keyCode: 32 },
    tilt: { key: "x", code: "KeyX", keyCode: 88 },
    restart: { key: "F2", code: "F2", keyCode: 113 },
} as const;
