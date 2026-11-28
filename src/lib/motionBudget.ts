/**
 * Global Motion Budget & Frame-Rate Monitor
 *
 * Automatically detects device performance:
 * If the main thread drops below ~40fps for 2 seconds (frame delta > 25ms),
 * switches to "lite" mode to preserve battery and maintain silky responsiveness.
 */

type MotionBudgetListener = (isLite: boolean) => void;

let isLiteMode = false;
const listeners = new Set<MotionBudgetListener>();

let frameCount = 0;
let slowFrameCount = 0;
let lastTimestamp = 0;
let isMonitoring = false;
let rafId: number | null = null;

function tick(timestamp: number) {
  if (lastTimestamp > 0) {
    const delta = timestamp - lastTimestamp;
    frameCount++;

    // 40 FPS corresponds to 25ms per frame. Frames taking longer than 25ms are slow.
    if (delta > 25) {
      slowFrameCount++;
    }

    // Every ~120 frames (~2 seconds at 60fps), evaluate slow frame ratio
    if (frameCount >= 120) {
      // If more than 40% of frames were slow, switch to lite mode
      if (slowFrameCount / frameCount > 0.4 && !isLiteMode) {
        setLiteMode(true);
      }
      frameCount = 0;
      slowFrameCount = 0;
    }
  }

  lastTimestamp = timestamp;
  rafId = requestAnimationFrame(tick);
}

export function startMotionBudgetMonitor() {
  if (isMonitoring || typeof window === "undefined") return;
  isMonitoring = true;
  lastTimestamp = performance.now();
  rafId = requestAnimationFrame(tick);
}

export function stopMotionBudgetMonitor() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  isMonitoring = false;
}

export function getIsLiteMode(): boolean {
  return isLiteMode;
}

export function setLiteMode(lite: boolean) {
  if (isLiteMode === lite) return;
  isLiteMode = lite;
  listeners.forEach((fn) => fn(lite));
}

export function subscribeMotionBudget(listener: MotionBudgetListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
