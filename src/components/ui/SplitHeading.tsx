"use client";

import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { subscribeScrollVelocity } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface SplitHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  revealOn?: "load" | "scroll";
  delayMs?: number;
}

/**
 * SplitHeading: Server-rendered heading that splits text into masked words.
 *
 * All words and inner spans exist directly in server-rendered HTML for SEO.
 * Upgraded with velocity-based scroll skew (max 2deg) that eases back to 0.
 */
export function SplitHeading({
  text,
  as: Tag = "h2",
  className = "",
  revealOn = "scroll",
  delayMs = 150,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [isIn, setIsIn] = useState(false);
  const [skewY, setSkewY] = useState(0);
  const prefersReduced = useReducedMotion();

  // Reveal trigger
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
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealOn, delayMs]);

  // Velocity-reactive scroll skew (max 2deg, eases to 0)
  useEffect(() => {
    if (prefersReduced) return;

    let targetSkew = 0;
    let currentSkew = 0;
    let rafId: number | null = null;

    const unsub = subscribeScrollVelocity((vel: number) => {
      // Clamped to max 2 degrees
      targetSkew = Math.max(-2, Math.min(2, -vel * 0.05));
    });

    const loop = () => {
      currentSkew += (targetSkew - currentSkew) * 0.12;
      targetSkew *= 0.88;

      if (Math.abs(currentSkew) > 0.01) {
        setSkewY(Number(currentSkew.toFixed(2)));
      } else if (skewY !== 0) {
        setSkewY(0);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      unsub();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, skewY]);

  const words = text.trim().split(/\s+/);

  return (
    <Tag
      ref={ref}
      className={clsx(className, isIn && "in")}
      data-words
      style={{
        transform: skewY !== 0 ? `skewY(${skewY}deg)` : undefined,
        transformOrigin: "left center",
        transition: "transform 0.15s ease-out",
        willChange: skewY !== 0 ? "transform" : undefined,
      }}
    >
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span className="w">
            <span style={{ "--i": i } as React.CSSProperties}>{word}</span>
          </span>
          {i < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </Tag>
  );
}
