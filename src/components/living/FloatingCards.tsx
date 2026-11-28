"use client";

import React, { useState, useEffect, useRef } from "react";
import clsx from "clsx";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";
import { getIsLiteMode, subscribeMotionBudget } from "@/lib/motionBudget";

export function FloatingCards() {
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();

  const [scrollY, setScrollY] = useState(0);
  const [pointer, setPointer] = useState({ nx: 0, ny: 0 });
  const [isLite, setIsLite] = useState(false);

  // Micro-interaction states on hover
  const [activeSlideDot, setActiveSlideDot] = useState(0);
  const [isReelHovered, setIsReelHovered] = useState(false);
  const [isProfileHovered, setIsProfileHovered] = useState(false);

  useEffect(() => {
    setIsLite(getIsLiteMode());
    const unsub = subscribeMotionBudget((lite) => setIsLite(lite));
    return unsub;
  }, []);

  // Scroll listener for scroll parallax
  useEffect(() => {
    if (prefersReduced) return;
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [prefersReduced]);

  // Pointer listener for mouse parallax
  useEffect(() => {
    if (prefersReduced || isTouch || isLite) return;
    const unsub = subscribePointer((state: PointerState) => {
      setPointer({ nx: state.nx, ny: state.ny });
    });
    return unsub;
  }, [prefersReduced, isTouch, isLite]);

  // Carousel dots advancing interval on hover
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeSlideDot > 0) {
      interval = setInterval(() => {
        setActiveSlideDot((prev) => (prev % 5) + 1);
      }, 700);
    }
    return () => clearInterval(interval);
  }, [activeSlideDot]);

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-visible">
      {/* 1. Carousel Draft Card (Moved lower to prevent overlapping the speech bubble) */}
      <InteractiveCard
        style={{ left: "-6%", top: "54%" }}
        rotation="-3deg"
        delay="0s"
        k={14}
        p={0.08}
        scrollY={scrollY}
        pointer={pointer}
        prefersReduced={prefersReduced || isLite}
        onHoverChange={(hovered) => setActiveSlideDot(hovered ? 1 : 0)}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-ink/90">
          <i className="w-2.5 h-2.5 rounded-full bg-primary block" />
          Carousel draft
        </span>
        <b className="block text-sm text-white font-bold mt-1">5 things clients ask first</b>
        <div className="flex items-center justify-between mt-1 text-xs text-muted">
          <span>Slide {activeSlideDot > 0 ? activeSlideDot : 1} of 5</span>
          {/* Slide progress dots */}
          <div className="flex gap-1 items-center ml-3">
            {[1, 2, 3, 4, 5].map((d) => (
              <span
                key={d}
                className={clsx(
                  "w-1.5 h-1.5 rounded-full transition-all duration-300",
                  (activeSlideDot === 0 && d === 1) || activeSlideDot === d
                    ? "bg-primary w-3"
                    : "bg-white/20"
                )}
              />
            ))}
          </div>
        </div>
      </InteractiveCard>

      {/* 2. Reel Script Card (Top-Right) */}
      <InteractiveCard
        style={{ right: "-2%", top: "12%" }}
        rotation="3deg"
        delay="-2s"
        k={-18}
        p={0.16}
        scrollY={scrollY}
        pointer={pointer}
        prefersReduced={prefersReduced || isLite}
        onHoverChange={setIsReelHovered}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-ink/90">
          <i className="w-2.5 h-2.5 rounded-full bg-primary block" />
          Reel script
        </span>
        <b className="block text-sm text-white font-bold mt-1">Hook · Story · Takeaway</b>
        <div className="h-1.5 w-full bg-surface-soft rounded-full mt-2.5 overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
            style={{ width: isReelHovered ? "100%" : "70%" }}
          />
        </div>
      </InteractiveCard>

      {/* 3. Profile Refresh Card (Bottom-Right) */}
      <InteractiveCard
        style={{ right: "-6%", bottom: "22%" }}
        rotation="-2deg"
        delay="-4s"
        k={-10}
        p={0.05}
        scrollY={scrollY}
        pointer={pointer}
        prefersReduced={prefersReduced || isLite}
        onHoverChange={setIsProfileHovered}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-ink/90">
            <i className="w-2.5 h-2.5 rounded-full bg-primary block" />
            Profile refresh
          </span>
          {/* Animated Verified Check Icon */}
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-primary ml-2" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        </div>
        <b className="block text-sm text-white font-bold mt-1 flex items-center gap-1.5">
          Bio: clear, specific, human
          {isProfileHovered && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary animate-pulse">
              Refreshed
            </span>
          )}
        </b>
      </InteractiveCard>
    </div>
  );
}

interface InteractiveCardProps {
  children: React.ReactNode;
  style: React.CSSProperties;
  rotation: string;
  delay: string;
  k: number;
  p: number;
  scrollY: number;
  pointer: { nx: number; ny: number };
  prefersReduced: boolean;
  onHoverChange?: (hovered: boolean) => void;
}

function InteractiveCard({
  children,
  style,
  rotation,
  delay,
  k,
  p,
  scrollY,
  pointer,
  prefersReduced,
  onHoverChange,
}: InteractiveCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, isHovered: false });
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);

    setTilt({
      rx: Math.max(-8, Math.min(8, -dy * 8)),
      ry: Math.max(-8, Math.min(8, dx * 8)),
      isHovered: true,
    });
  };

  const handlePointerEnter = () => {
    setTilt((prev) => ({ ...prev, isHovered: true }));
    onHoverChange?.(true);
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, isHovered: false });
    onHoverChange?.(false);
  };

  const parallaxX = prefersReduced ? 0 : pointer.nx * k;
  const parallaxY = prefersReduced ? 0 : pointer.ny * k;
  const scrollOffset = prefersReduced ? 0 : -scrollY * p;

  return (
    <div
      className="absolute z-20 pointer-events-auto select-none"
      style={{
        ...style,
        transform: `translate3d(0, ${scrollOffset.toFixed(1)}px, 0)`,
        transition: "transform 0.1s ease-out",
      }}
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className={clsx(
          "glass p-3.5 px-4 rounded-[18px] text-xs leading-normal cursor-pointer",
          "border border-white/20 shadow-[0_22px_40px_-18px_rgba(36,32,43,0.45)] transition-all duration-300",
          !prefersReduced && "animate-card-float",
          tilt.isHovered &&
            "scale-[1.04] -translate-y-2 border-primary/50 shadow-[0_25px_50px_-15px_rgba(116,37,224,0.4)]"
        )}
        style={{
          transform: `perspective(600px) translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(
            1
          )}px, 0) rotate(${rotation}) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          animationDelay: delay,
        }}
      >
        {children}
      </div>
    </div>
  );
}
