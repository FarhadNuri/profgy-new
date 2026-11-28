"use client";

import React, { useRef, useEffect, useState } from "react";
import clsx from "clsx";
import { whyContent, type WhyItem } from "@/content/why";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function WhyProfgyRows() {
  const prefersReduced = useReducedMotion();
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hasEntered, setHasEntered] = useState<boolean[]>(
    new Array(whyContent.reasons.length).fill(false)
  );

  useEffect(() => {
    if (prefersReduced) {
      setHasEntered(new Array(whyContent.reasons.length).fill(true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute("data-index"));
            if (!isNaN(index)) {
              setHasEntered((prev) => {
                const next = [...prev];
                next[index] = true;
                return next;
              });
              observer.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.3 }
    );

    rowRefs.current.forEach((row) => {
      if (row) observer.observe(row);
    });

    return () => observer.disconnect();
  }, [prefersReduced]);

  return (
    <div className="mt-14 md:mt-16 border-t border-line">
      {whyContent.reasons.map((item: WhyItem, idx: number) => {
        const isDrawn = hasEntered[idx];

        return (
          <div
            key={item.title}
            data-index={idx}
            ref={(el) => {
              rowRefs.current[idx] = el;
            }}
            className={clsx(
              "group relative grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-4 md:gap-8 py-8 md:py-9 items-baseline border-b border-line",
              "transition-all duration-400 ease-reveal select-none cursor-default",
              "hover:pl-4 md:hover:pl-6 hover:bg-gradient-to-r hover:from-surface-soft/80 hover:to-transparent"
            )}
          >
            {/* Animated top border line drawing as row enters viewport */}
            <div
              className="absolute top-0 left-0 right-0 h-[1px] bg-primary transition-transform duration-800 ease-reveal origin-left"
              style={{
                transform: isDrawn ? "scaleX(1)" : "scaleX(0)",
              }}
              aria-hidden="true"
            />

            {/* Editorial Serif Heading with Soft Italic Cross-Fade */}
            <div className="relative">
              <h3 className="font-serif font-normal text-2xl sm:text-[clamp(1.8rem,3.6vw,2.9rem)] leading-[1.05] tracking-[-0.02em] text-ink">
                {/* Regular title layer */}
                <span className="block transition-all duration-350 group-hover:opacity-0 group-hover:translate-x-1">
                  {item.title}
                </span>
                {/* Italic editorial hover title layer */}
                <span className="absolute inset-0 italic text-white opacity-0 -translate-x-1 transition-all duration-350 group-hover:opacity-100 group-hover:translate-x-0">
                  {item.title}
                </span>
              </h3>
            </div>

            {/* Explanatory description */}
            <p className="text-muted text-base sm:text-lg leading-relaxed">
              {item.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
