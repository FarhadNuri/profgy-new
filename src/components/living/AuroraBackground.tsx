"use client";

import React, { useEffect, useRef, useState } from "react";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { subscribeMascotState, type MascotState } from "@/lib/mascotStore";
import { subscribeMotionBudget, getIsLiteMode } from "@/lib/motionBudget";
import { useIsTouch } from "@/hooks/useIsTouch";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function AuroraBackground() {
  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [mascotState, setMascotState] = useState<MascotState>("active");
  const [isLite, setIsLite] = useState(false);

  useEffect(() => {
    setIsLite(getIsLiteMode());
    const unsubBudget = subscribeMotionBudget((lite) => setIsLite(lite));
    const unsubMascot = subscribeMascotState((s) => setMascotState(s));

    return () => {
      unsubBudget();
      unsubMascot();
    };
  }, []);

  useEffect(() => {
    // Spotlight disabled on touch, reduced motion, or lite mode
    if (isTouch || prefersReduced || isLite) return;

    const el = spotlightRef.current;
    if (!el) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let isInside = false;
    let rafId: number | null = null;

    const unsubscribe = subscribePointer((state: PointerState) => {
      targetX = state.x;
      targetY = state.y;
      isInside = state.isInside;
    });

    function renderLoop() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      if (el) {
        el.style.transform = `translate3d(${currentX - 250}px, ${currentY - 250}px, 0)`;
        el.style.opacity = isInside && mascotState !== "asleep" ? "1" : "0";
      }

      rafId = requestAnimationFrame(renderLoop);
    }

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      unsubscribe();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isTouch, prefersReduced, isLite, mascotState]);

  const isAsleep = mascotState === "asleep";
  const isIdle = mascotState === "idle";

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-opacity duration-1000"
      style={{
        opacity: isAsleep ? 0.7 : 1, // Dims 30% when Prof falls asleep
      }}
      aria-hidden="true"
    >
      {/* Interactive Cursor Spotlight (Disabled in Lite Mode & Touch) */}
      {!isTouch && !prefersReduced && !isLite && (
        <div
          ref={spotlightRef}
          className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full blur-[50px] pointer-events-none transition-opacity duration-500 will-change-transform opacity-0"
          style={{
            background:
              "radial-gradient(circle, rgba(116, 37, 224, 0.25) 0%, rgba(91, 29, 179, 0.1) 45%, transparent 70%)",
          }}
        />
      )}

      {/* Film-grain texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] mix-blend-screen pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
        }}
      />
    </div>
  );
}
