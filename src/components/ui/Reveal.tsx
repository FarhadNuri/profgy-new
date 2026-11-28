"use client";

import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";

export interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  revealOn?: "scroll" | "load";
  delayMs?: number;
}

/**
 * Reveal: Replicates the reference HTML's `.rv` fade-up effect.
 *
 * Text and DOM elements exist in SSR HTML.
 * When JavaScript is disabled, elements are completely visible.
 * When JavaScript is enabled (`.js`), elements start with opacity 0 and
 * translateY(24px), transitioning up with `--d` staggered delay when intersecting.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  revealOn = "scroll",
  delayMs = 500,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isIn, setIsIn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (revealOn === "load") {
      const timer = setTimeout(() => setIsIn(true), delayMs);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsIn(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealOn, delayMs]);

  return (
    <div
      ref={ref}
      className={clsx("rv", isIn && "in", className)}
      style={{ "--d": delay } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
