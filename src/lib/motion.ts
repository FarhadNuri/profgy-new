import type Lenis from "lenis";

/**
 * ProfGy Motion Tokens & System Constants
 * Strictly matching docs/DESIGN_TOKENS.md
 */
export const MOTION = {
  ease: {
    reveal: [0.2, 0.7, 0.2, 1] as const,
    spring: [0.3, 1.5, 0.5, 1] as const,
  },
  duration: {
    fast: 0.25,
    normal: 0.5,
    slow: 0.85,
  },
  stagger: {
    words: 0.055,
    cards: 0.09,
  },
};

export type ScrollVelocityListener = (velocity: number) => void;

let currentScrollVelocity = 0;
let lenisInstance: Lenis | null = null;
const velocityListeners = new Set<ScrollVelocityListener>();

export function setLenisInstance(instance: Lenis | null) {
  lenisInstance = instance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function setScrollVelocity(velocity: number) {
  currentScrollVelocity = velocity;
  velocityListeners.forEach((fn) => fn(velocity));
}

export function getScrollVelocity(): number {
  return currentScrollVelocity;
}

export function subscribeScrollVelocity(listener: ScrollVelocityListener): () => void {
  velocityListeners.add(listener);
  return () => {
    velocityListeners.delete(listener);
  };
}
