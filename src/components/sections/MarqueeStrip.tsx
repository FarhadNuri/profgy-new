"use client";

import React, { useEffect, useRef } from "react";
import { subscribeScrollVelocity } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const WORDS = [
  "Strategy",
  "Content",
  "Identity",
  "Recognition",
  "Authority",
  "Positioning",
  "Influence",
  "Audience",
];

export function MarqueeStrip() {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced) return;

    const track = trackRef.current;
    if (!track) return;

    let offset = 0;
    let velocityMultiplier = 0;
    let rafId: number | null = null;

    const unsub = subscribeScrollVelocity((vel) => {
      // Clamped velocity factor
      velocityMultiplier = Math.max(-12, Math.min(12, vel * 0.08));
    });

    const animate = () => {
      // Decay velocity back to baseline idle speed of 0.6px per frame
      velocityMultiplier *= 0.94;
      const step = 0.6 + velocityMultiplier;

      offset -= step;
      if (track) {
        // Wrap around half length
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          if (offset <= -halfWidth) offset += halfWidth;
          if (offset > 0) offset -= halfWidth;
        }
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      unsub();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  return (
    <aside
      aria-label="Core Capabilities"
      className="relative w-full overflow-hidden py-8 border-y border-line bg-black/40 backdrop-blur-md select-none"
    >
      {/* Side gradient mask fades */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-canvas to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-canvas to-transparent z-10 pointer-events-none" />

      <div ref={trackRef} className="flex whitespace-nowrap will-change-transform w-max">
        {/* Real semantic text */}
        <div className="flex items-center gap-10 md:gap-14 text-sm md:text-base font-bold uppercase tracking-[0.2em] text-muted/60">
          {WORDS.map((word, i) => (
            <React.Fragment key={i}>
              <span className="hover:text-primary transition-colors duration-200 cursor-default">
                {word}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
            </React.Fragment>
          ))}
        </div>

        {/* Aria-hidden clone for infinite loop */}
        <div
          aria-hidden="true"
          className="flex items-center gap-10 md:gap-14 text-sm md:text-base font-bold uppercase tracking-[0.2em] text-muted/60 ml-10 md:ml-14"
        >
          {WORDS.map((word, i) => (
            <React.Fragment key={`clone-${i}`}>
              <span className="hover:text-primary transition-colors duration-200 cursor-default">
                {word}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
            </React.Fragment>
          ))}
        </div>
      </div>
    </aside>
  );
}
