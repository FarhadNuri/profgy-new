"use client";

import React, { useRef, useState, useEffect } from "react";
import clsx from "clsx";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";

export interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  variant?: "primary" | "dark";
}

export function MagneticButton({
  children,
  icon,
  className = "",
  variant = "primary",
  onClick,
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();

  const [buttonOffset, setButtonOffset] = useState({ x: 0, y: 0 });
  const [iconOffset, setIconOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (prefersReduced || isTouch) return;

    const unsub = subscribePointer((state: PointerState) => {
      const btn = btnRef.current;
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = state.x - cx;
      const dy = state.y - cy;
      const dist = Math.hypot(dx, dy);

      // Magnetic attraction within 80px radius (max 10px button translation)
      if (dist < 80 && dist > 0) {
        const pull = (1 - dist / 80) * 10;
        const bx = (dx / dist) * pull;
        const by = (dy / dist) * pull;

        setButtonOffset({ x: bx, y: by });
        // Arrow icon follows slightly more than label for inner parallax
        setIconOffset({ x: bx * 1.5, y: by * 1.5 });
      } else {
        setButtonOffset({ x: 0, y: 0 });
        setIconOffset({ x: 0, y: 0 });
      }
    });

    return unsub;
  }, [prefersReduced, isTouch]);

  return (
    <button
      ref={btnRef}
      onClick={onClick}
      className={clsx(
        "group relative overflow-hidden inline-flex items-center justify-center gap-2.5",
        "px-7 py-4 rounded-btn font-semibold text-base select-none",
        "transition-transform duration-200 ease-spring active:scale-[0.94]",
        variant === "primary" &&
          "bg-white text-black hover:text-white hover:shadow-glow",
        variant === "dark" &&
          "bg-white text-black hover:text-white",
        className
      )}
      style={{
        transform: `translate3d(${buttonOffset.x.toFixed(1)}px, ${buttonOffset.y.toFixed(1)}px, 0)`,
      }}
      {...props}
    >
      {/* Sliding color layer on hover */}
      <span
        className={clsx(
          "absolute inset-0 translate-y-[101%] group-hover:translate-y-0 transition-transform duration-350 ease-reveal -z-0",
          variant === "primary" ? "bg-primary" : "bg-black"
        )}
        aria-hidden="true"
      />

      {/* Button Label */}
      <span className="relative z-10">{children}</span>

      {/* Parallax Icon */}
      {icon && (
        <span
          className="relative z-10 transition-transform duration-250 ease-spring"
          style={{
            transform: `translate3d(${iconOffset.x.toFixed(1)}px, ${iconOffset.y.toFixed(1)}px, 0)`,
          }}
        >
          {icon}
        </span>
      )}
    </button>
  );
}
