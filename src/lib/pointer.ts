/**
 * Client-only Pointer Engine
 *
 * Single passive pointer listener on window throttled via requestAnimationFrame.
 * Exposes a subscription API, snapshot getter, smoothed follower helper,
 * and automatically pauses when the document is hidden.
 */

export interface PointerState {
  x: number;
  y: number;
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  speed: number;
  lastMoveAt: number;
  isInside: boolean;
  isTouch: boolean;
  isDown: boolean;
  target: EventTarget | null;
}

export type PointerSubscriber = (state: PointerState) => void;

let state: PointerState = {
  x: 0,
  y: 0,
  nx: 0,
  ny: 0,
  vx: 0,
  vy: 0,
  speed: 0,
  lastMoveAt: 0,
  isInside: false,
  isTouch: false,
  isDown: false,
  target: null,
};

const subscribers = new Set<PointerSubscriber>();

let isInitialized = false;
let rafId: number | null = null;
let lastX = 0;
let lastY = 0;
let lastTime = 0;
let pendingEvent: PointerEvent | null = null;
let isPageVisible = true;

function updatePhysics(timestamp: number) {
  if (!isPageVisible) {
    rafId = null;
    return;
  }

  if (pendingEvent) {
    const e = pendingEvent;
    pendingEvent = null;

    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;

    state.x = e.clientX;
    state.y = e.clientY;
    state.nx = Math.max(-1, Math.min(1, (state.x / width - 0.5) * 2));
    state.ny = Math.max(-1, Math.min(1, (state.y / height - 0.5) * 2));
    state.isTouch = e.pointerType === "touch";
    state.isInside = true;
    state.lastMoveAt = timestamp;
    state.target = e.target;

    if (lastTime > 0) {
      const dt = Math.max(1, timestamp - lastTime);
      const rawVx = (state.x - lastX) / dt;
      const rawVy = (state.y - lastY) / dt;

      // Exponential moving average for velocity smoothing
      const alpha = 0.25;
      state.vx = state.vx * (1 - alpha) + rawVx * alpha;
      state.vy = state.vy * (1 - alpha) + rawVy * alpha;
      state.speed = Math.hypot(state.vx, state.vy);
    }

    lastX = state.x;
    lastY = state.y;
    lastTime = timestamp;

    // Notify all active subscribers
    subscribers.forEach((fn) => {
      try {
        fn(state);
      } catch (err) {
        console.error("[Pointer Engine] Subscriber error:", err);
      }
    });
  } else if (lastTime > 0 && timestamp - lastTime > 64) {
    // Decelerate velocity when pointer is stationary
    state.vx *= 0.8;
    state.vy *= 0.8;
    state.speed = Math.hypot(state.vx, state.vy);
  }

  rafId = requestAnimationFrame(updatePhysics);
}

function handlePointerMove(e: PointerEvent) {
  pendingEvent = e;
  if (!rafId && isPageVisible) {
    rafId = requestAnimationFrame(updatePhysics);
  }
}

function handlePointerDown(e: PointerEvent) {
  state.isDown = true;
  state.isTouch = e.pointerType === "touch";
  state.isInside = true;
  state.target = e.target;
  subscribers.forEach((fn) => fn(state));
}

function handlePointerUp() {
  state.isDown = false;
  subscribers.forEach((fn) => fn(state));
}

function handlePointerLeave() {
  state.isInside = false;
  state.vx = 0;
  state.vy = 0;
  state.speed = 0;
  subscribers.forEach((fn) => fn(state));
}

function handlePointerEnter() {
  state.isInside = true;
  subscribers.forEach((fn) => fn(state));
}

function handleVisibilityChange() {
  isPageVisible = document.visibilityState === "visible";
  if (!isPageVisible) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  } else if (!rafId) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(updatePhysics);
  }
}

function ensureListeners() {
  if (isInitialized || typeof window === "undefined") return;

  isInitialized = true;
  isPageVisible = document.visibilityState === "visible";

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerDown, { passive: true });
  window.addEventListener("pointerup", handlePointerUp, { passive: true });
  document.addEventListener("pointerleave", handlePointerLeave, { passive: true });
  document.addEventListener("pointerenter", handlePointerEnter, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange, { passive: true });

  if (isPageVisible) {
    rafId = requestAnimationFrame(updatePhysics);
  }
}

/**
 * Get current snapshot of pointer state
 */
export function getPointerState(): Readonly<PointerState> {
  if (typeof window !== "undefined" && !isInitialized) {
    ensureListeners();
  }
  return state;
}

/**
 * Subscribe to pointer changes
 * Returns an unsubscribe callback
 */
export function subscribePointer(subscriber: PointerSubscriber): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  ensureListeners();
  subscribers.add(subscriber);

  // Deliver immediate current state upon subscription
  subscriber(state);

  return () => {
    subscribers.delete(subscriber);
  };
}

export interface FollowerOptions {
  ease?: number;
  initialX?: number;
  initialY?: number;
}

/**
 * Helper to calculate smoothed (lerp-based) trailing coordinates
 * @param options ease factor (0..1) and optional initial coordinates
 */
export function createFollower({ ease = 0.1, initialX = 0, initialY = 0 }: FollowerOptions = {}) {
  let cx = initialX;
  let cy = initialY;

  return (targetX = state.x, targetY = state.y) => {
    cx += (targetX - cx) * ease;
    cy += (targetY - cy) * ease;
    return { x: cx, y: cy };
  };
}
