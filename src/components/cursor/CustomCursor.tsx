"use client";

import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";

export type CursorMode =
  | "default"
  | "link"
  | "cta"
  | "view"
  | "meet"
  | "prof"
  | "text";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export function CustomCursor() {
  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hasMoved, setHasMoved] = useState(false);
  const hasMovedRef = useRef(false);

  const [mode, setMode] = useState<CursorMode>("default");
  const modeRef = useRef<CursorMode>("default");

  const [isVisible, setIsVisible] = useState(false);
  const isVisibleRef = useRef(false);

  const [isPressed, setIsPressed] = useState(false);
  const isPressedRef = useRef(false);

  const [ripples, setRipples] = useState<Ripple[]>([]);

  // Add custom-cursor-active class to <html> only after mounting on fine pointer devices
  useEffect(() => {
    if (isTouch) return;
    const isFine = window.matchMedia("(pointer: fine)").matches;
    if (isFine) {
      document.documentElement.classList.add("custom-cursor-active");
    }
    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
    };
  }, [isTouch]);

  useEffect(() => {
    if (isTouch) return;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let prevX = -100;
    let prevY = -100;

    let wasDown = false;
    let rafId: number | null = null;

    const unsub = subscribePointer((state: PointerState) => {
      targetX = state.x;
      targetY = state.y;

      // On first entrance, instantly place ring at cursor location (no (0,0) jump)
      if (!hasMovedRef.current && state.isInside && state.x > 0 && state.y > 0) {
        hasMovedRef.current = true;
        setHasMoved(true);
        ringX = targetX;
        ringY = targetY;
        prevX = targetX;
        prevY = targetY;
      }

      if (state.isInside !== isVisibleRef.current) {
        isVisibleRef.current = state.isInside;
        setIsVisible(state.isInside);
      }

      if (state.isDown !== isPressedRef.current) {
        isPressedRef.current = state.isDown;
        setIsPressed(state.isDown);
      }

      // Click ripple on release
      if (wasDown && !state.isDown && !prefersReduced) {
        const id = Date.now();
        setRipples((prev) => [...prev.slice(-3), { id, x: targetX, y: targetY }]);
        setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 500);
      }
      wasDown = state.isDown;

      // Efficient DOM target inspection without synchronous elementFromPoint layout reflows
      let nextMode: CursorMode = "default";
      if (state.target && state.target instanceof Element) {
        const el = state.target;
        if (
          el.closest("input, textarea, select, [contenteditable]") ||
          el.getAttribute("data-cursor") === "text"
        ) {
          nextMode = "text";
        } else {
          const cursorAttr = el.closest("[data-cursor]")?.getAttribute("data-cursor");
          if (cursorAttr) {
            nextMode = cursorAttr as CursorMode;
          } else if (el.closest("a, button")) {
            nextMode = "link";
          } else {
            nextMode = "default";
          }
        }
      }

      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    });

    // Snappy, silky lerp factor (0.4 gives tight tracking without feeling sluggish)
    const lerpFactor = prefersReduced ? 1 : 0.4;

    function renderLoop() {
      // Dot follows target instantly with 0 latency
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX - 4}px, ${targetY - 4}px, 0)`;
      }

      // Ring follows with responsive lerp
      ringX += (targetX - ringX) * lerpFactor;
      ringY += (targetY - ringY) * lerpFactor;

      // Velocity directional stretch calculation
      const vx = targetX - prevX;
      const vy = targetY - prevY;
      prevX = targetX;
      prevY = targetY;

      const speed = Math.hypot(vx, vy);
      const angle = Math.atan2(vy, vx);

      let stretchX = 1;
      let stretchY = 1;
      if (!prefersReduced && speed > 2) {
        stretchX = Math.min(1.25, 1 + speed * 0.006);
        stretchY = Math.max(0.82, 1 - speed * 0.004);
      }

      if (ringRef.current) {
        const angleDeg = (angle * 180) / Math.PI;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${angleDeg}deg) scale(${stretchX}, ${stretchY}) rotate(${-angleDeg}deg)`;
      }

      rafId = requestAnimationFrame(renderLoop);
    }

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      unsub();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isTouch, prefersReduced]);

  if (isTouch) return null;

  const isTextMode = mode === "text";
  const shouldShow = isVisible && !isTextMode && hasMoved;

  return (
    <div
      className={clsx(
        "fixed inset-0 pointer-events-none z-[9999] select-none transition-opacity duration-200",
        shouldShow ? "opacity-100" : "opacity-0"
      )}
      aria-hidden="true"
    >
      {/* Layer 1: Solid 8px White Dot (Instant follow with mix-blend-mode: difference) */}
      <div
        ref={dotRef}
        className={clsx(
          "fixed top-0 left-0 w-2 h-2 rounded-full bg-white mix-blend-difference pointer-events-none will-change-transform",
          (mode === "cta" || mode === "view" || mode === "meet" || mode === "prof") &&
            "scale-0"
        )}
      />

      {/* Layer 2: Interactive Outer Ring (Responsive lerp, NO css transition on transform) */}
      <div
        ref={ringRef}
        className={clsx(
          "fixed top-0 left-0 rounded-full flex items-center justify-center pointer-events-none will-change-transform",
          "transition-[width,height,background-color,border-color,box-shadow,border-radius] duration-200 ease-out",
          // Default State (36px ring, 1.5px violet border)
          mode === "default" &&
            "w-9 h-9 border-[1.5px] border-primary bg-transparent",
          // Link / Button State (64px, 15% violet fill)
          mode === "link" &&
            "w-16 h-16 border-[1.5px] border-primary bg-primary/15 backdrop-blur-[2px]",
          // CTA State (Solid violet circle with white arrow)
          mode === "cta" &&
            "w-14 h-14 bg-primary text-white border-0 shadow-glow",
          // View State (Work cards, 88px with 'View' label)
          mode === "view" &&
            "w-[88px] h-[88px] bg-primary/85 text-white font-bold text-xs tracking-wider uppercase border border-white/30 backdrop-blur-md shadow-glow",
          // Meet State (Character cards, 88px with 'Meet' label)
          mode === "meet" &&
            "w-[88px] h-[88px] bg-primary/85 text-white font-bold text-xs tracking-wider uppercase border border-white/30 backdrop-blur-md shadow-glow",
          // Prof Mascot State (Speech bubble shape that says 'Hi')
          mode === "prof" &&
            "w-12 h-12 rounded-[16px_16px_16px_4px] bg-white text-black font-extrabold text-xs shadow-2xl border border-primary",
          // Pressed Squeeze (scale to 80%)
          isPressed && "scale-80"
        )}
      >
        {/* Mode-specific content inside ring */}
        {mode === "cta" && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 text-white animate-pulse"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        )}

        {mode === "view" && <span>View</span>}
        {mode === "meet" && <span>Meet</span>}
        {mode === "prof" && <span>Hi</span>}
      </div>

      {/* Click Release Expanding Ripples */}
      {ripples.map((r) => (
        <div
          key={r.id}
          className="fixed top-0 left-0 w-8 h-8 rounded-full border border-primary pointer-events-none animate-cursor-ripple -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
          }}
        />
      ))}
    </div>
  );
}
