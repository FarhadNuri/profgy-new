"use client";

import React, { useRef, useEffect, useState } from "react";
import clsx from "clsx";
import { servicesContent, type ServiceItem } from "@/content/services";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";

export function ServicesGrid() {
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hasEntered, setHasEntered] = useState<boolean[]>(new Array(servicesContent.services.length).fill(false));

  // Intersection observer for card pop entrance and self-drawing SVG icons
  useEffect(() => {
    if (prefersReduced) {
      setHasEntered(new Array(servicesContent.services.length).fill(true));
      return;
    }

    const cards = cardRefs.current;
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
      { threshold: 0.15 }
    );

    cards.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, [prefersReduced]);

  // Shared pointer subscriber to update local card spotlight CSS variables (--mx, --my)
  useEffect(() => {
    if (prefersReduced || isTouch) return;

    const unsub = subscribePointer((state: PointerState) => {
      cardRefs.current.forEach((card) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        // Check if cursor is near the card
        if (
          state.x >= rect.left - 60 &&
          state.x <= rect.right + 60 &&
          state.y >= rect.top - 60 &&
          state.y <= rect.bottom + 60
        ) {
          const mx = state.x - rect.left;
          const my = state.y - rect.top;
          card.style.setProperty("--mx", `${mx}px`);
          card.style.setProperty("--my", `${my}px`);
          card.style.setProperty("--spotlight-opacity", "1");
        } else {
          card.style.setProperty("--spotlight-opacity", "0");
        }
      });
    });

    return unsub;
  }, [prefersReduced, isTouch]);

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-16"
    >
      {servicesContent.services.map((service: ServiceItem, idx: number) => {
        const isMiddleCol = idx % 3 === 1;
        const isDrawn = hasEntered[idx];

        return (
          <div
            key={service.id}
            data-index={idx}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className={clsx(
              "group relative overflow-hidden rounded-card p-[30px] min-h-[260px] isolation-isolate select-none",
              "glass border border-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
              isMiddleCol && "lg:mt-[34px]",
              // Spring physics scroll pop entrance
              "transition-all duration-700 ease-[cubic-bezier(0.34,1.5,0.64,1)]",
              isDrawn || prefersReduced
                ? "opacity-100 translate-y-0 scale-100"
                : "opacity-0 translate-y-12 scale-[0.91] pointer-events-none",
              // Interactive hover lift once popped in
              (isDrawn || prefersReduced) &&
                "hover:-translate-y-2.5 hover:scale-[1.02] hover:shadow-[0_30px_50px_-28px_rgba(116,37,224,0.5)]"
            )}
            style={{
              transitionDelay: prefersReduced
                ? "0ms"
                : `${(idx % 3) * 110 + Math.floor(idx / 3) * 50}ms`,
            }}
          >
            {/* Cursor-following spotlight border overlay */}
            <div
              className="absolute inset-0 pointer-events-none rounded-card transition-opacity duration-300 -z-10"
              style={{
                background:
                  "radial-gradient(350px circle at var(--mx, -500px) var(--my, -500px), rgba(116, 37, 224, 0.25), transparent 70%)",
                opacity: "var(--spotlight-opacity, 0)",
              }}
            />

            {/* Background expanding circle on hover */}
            <div
              className="absolute w-[260px] h-[260px] rounded-full bg-surface-soft -right-[110px] -bottom-[130px] -z-10 transition-transform duration-600 ease-reveal group-hover:scale-[2.6]"
              aria-hidden="true"
            />

            {/* Service Icon with self-drawing stroke animation */}
            <div className="w-16 h-16 rounded-[20px] bg-canvas flex items-center justify-center mb-6 transition-all duration-400 group-hover:bg-primary group-hover:-rotate-8 group-hover:scale-105 shadow-md">
              <svg
                viewBox="0 0 48 48"
                className="w-[34px] h-[34px] fill-none stroke-primary stroke-[2.4] stroke-linecap-round stroke-linejoin-round transition-colors duration-400 group-hover:stroke-white"
              >
                <path
                  d={service.iconPath}
                  style={{
                    strokeDasharray: 220,
                    strokeDashoffset: isDrawn || prefersReduced ? 0 : 220,
                    transition: "stroke-dashoffset 1.2s cubic-bezier(0.2, 0.7, 0.2, 1)",
                  }}
                />
              </svg>
            </div>

            {/* Title & Description */}
            <h3 className="text-[1.35rem] tracking-[-0.02em] leading-tight font-semibold text-ink mb-2.5">
              {service.title}
            </h3>
            <p className="text-muted text-[0.98rem] leading-relaxed">
              {service.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
