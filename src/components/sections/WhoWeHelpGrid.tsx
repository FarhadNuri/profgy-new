"use client";

import React, { useState, useEffect, useRef } from "react";
import clsx from "clsx";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";
import { personasContent } from "@/content/personas";

export function WhoWeHelpGrid() {
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();
  const [activeMobileId, setActiveMobileId] = useState<string | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const pupilRefs = useRef<(SVGCircleElement | null)[]>([]);

  // Random character blinking loop
  useEffect(() => {
    if (prefersReduced) return;
    let timer: NodeJS.Timeout;

    const scheduleBlink = () => {
      timer = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 130);
      }, 3000 + Math.random() * 3000);
    };

    scheduleBlink();
    return () => clearTimeout(timer);
  }, [prefersReduced]);

  // Pointer tracking for pupils
  useEffect(() => {
    if (prefersReduced || isTouch) return;

    const unsub = subscribePointer((state: PointerState) => {
      pupilRefs.current.forEach((pupil) => {
        if (!pupil) return;
        const rect = pupil.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = state.x - cx;
        const dy = state.y - cy;
        const angle = Math.atan2(dy, dx);
        const distance = Math.min(2.5, Math.hypot(dx, dy) / 45);

        const px = Math.cos(angle) * distance;
        const py = Math.sin(angle) * distance;
        pupil.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      });
    });

    return unsub;
  }, [prefersReduced, isTouch]);

  const toggleMobileActive = (id: string) => {
    setActiveMobileId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-[18px] mt-16 md:mt-[70px] items-end"
    >
      {personasContent.personas.map((persona, idx) => {
        const isHoveredOrActive = activeMobileId === persona.id;

        return (
          <div
            key={persona.id}
            tabIndex={0}
            data-cursor="meet"
            onClick={() => toggleMobileActive(persona.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                toggleMobileActive(persona.id);
              }
            }}
            className={clsx(
              "group relative text-center cursor-pointer pb-1.5 focus:outline-none",
              idx === 1 && "md:mb-[34px]",
              idx === 2 && "md:mb-[14px]",
              idx === 3 && "md:mb-[46px]",
              idx === 4 && "col-span-2 md:col-span-1 max-w-[65%] md:max-w-none mx-auto w-full"
            )}
            style={{ "--d": idx } as React.CSSProperties}
          >
            {/* Character SVG Container */}
            <div className="relative inline-block w-full max-w-[190px]">
              <svg
                viewBox="0 0 140 172"
                role="img"
                aria-label={`${persona.role} character`}
                className={clsx(
                  "w-full h-auto bg-white/[0.07] border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]",
                  "backdrop-blur-[16px] rounded-[28px] pt-2.5 px-1.5 transition-transform duration-500 ease-spring",
                  "group-hover:-translate-y-3 group-hover:-rotate-3 group-hover:scale-[1.04]",
                  "group-focus-visible:-translate-y-3 group-focus-visible:-rotate-3 group-focus-visible:scale-[1.04]",
                  "group-focus-visible:ring-2 group-focus-visible:ring-primary"
                )}
              >
                {/* Body Component */}
                {renderCharacterBody(persona.id)}

                {/* Face & Head Component */}
                <g>
                  {/* Neck */}
                  <rect
                    x="60"
                    y="88"
                    width="20"
                    height="20"
                    rx="8"
                    fill={persona.skinTone}
                    filter="brightness(0.92)"
                  />
                  {/* Head */}
                  <circle cx="70" cy="62" r="28" fill={persona.skinTone} />

                  {/* Eyes (Blinkable) */}
                  <g
                    style={{
                      transform: isBlinking ? "scaleY(0.1)" : "none",
                      transformOrigin: "70px 63px",
                      transition: "transform 80ms ease",
                    }}
                  >
                    <circle
                      ref={(el) => {
                        pupilRefs.current[idx * 2] = el;
                      }}
                      cx="59"
                      cy="63"
                      r="2.6"
                      fill="#24202B"
                    />
                    <circle
                      ref={(el) => {
                        pupilRefs.current[idx * 2 + 1] = el;
                      }}
                      cx="81"
                      cy="63"
                      r="2.6"
                      fill="#24202B"
                    />
                  </g>

                  {/* Smile */}
                  <path
                    d="M62 74q8 7 16 0"
                    stroke="#24202B"
                    strokeWidth="2.4"
                    fill="none"
                    strokeLinecap="round"
                  />

                  {/* Persona-specific headwear / hair / glasses */}
                  {renderCharacterHairAndGear(persona.id)}
                </g>
              </svg>
            </div>

            {/* Role Pill with enlarged glass border & padding */}
            <div className="mt-3.5">
              <span
                className={clsx(
                  "inline-block px-5 py-2 rounded-full font-medium text-[0.92rem] tracking-wide transition-all duration-300 select-none",
                  "bg-white/[0.08] border border-white/[0.22] text-ink backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.3)]",
                  "group-hover:bg-primary group-hover:border-primary group-hover:text-white group-hover:shadow-glow",
                  "group-focus-visible:bg-primary group-focus-visible:border-primary group-focus-visible:text-white"
                )}
              >
                {persona.role}
              </span>
            </div>

            {/* Floating Tooltip (Desktop) / Visible Description (Mobile) */}
            <p
              className={clsx(
                "text-xs md:text-[0.85rem] leading-relaxed transition-all duration-300 select-none",
                // Mobile layout: static beneath pill
                "mt-2.5 text-muted md:text-black",
                // Desktop layout: absolute hover tooltip
                "md:absolute md:bottom-[calc(100%-6px)] md:w-[210px] md:bg-white md:p-3.5 md:rounded-2xl md:shadow-2xl md:z-10",
                idx === 0
                  ? "md:left-0 md:-translate-y-2 md:group-hover:translate-y-0"
                  : idx === 4
                  ? "md:right-0 md:left-auto md:-translate-y-2 md:group-hover:translate-y-0"
                  : "md:left-1/2 md:-translate-x-1/2 md:translate-y-2 md:group-hover:translate-y-0",
                "md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-visible:opacity-100",
                isHoveredOrActive && "opacity-100"
              )}
            >
              {persona.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function renderCharacterBody(id: string) {
  switch (id) {
    case "lawyer":
      return (
        <g>
          <path d="M16 168C16 122 40 104 70 104s54 18 54 64z" fill="#24202B" />
          <path d="M54 106l16 26 16-26z" fill="#fff" />
          <path d="M66 112h8l3 22-7 8-7-8z" fill="#7425E0" />
        </g>
      );
    case "doctor":
      return (
        <g>
          <path
            d="M16 168C16 122 40 104 70 104s54 18 54 64z"
            fill="#fff"
            stroke="#d9d0e8"
            strokeWidth="2"
          />
          <path
            d="M52 108q0 24 18 24t18-24"
            fill="none"
            stroke="#24202B"
            strokeWidth="3"
          />
          <circle cx="70" cy="136" r="5" fill="#7425E0" />
        </g>
      );
    case "engineer":
      return (
        <g>
          <path d="M16 168C16 122 40 104 70 104s54 18 54 64z" fill="#4a4256" />
          <path d="M40 112l12 56M100 112L88 168" stroke="#F2B84B" strokeWidth="7" />
        </g>
      );
    case "entrepreneur":
      return (
        <g>
          <path d="M16 168C16 122 40 104 70 104s54 18 54 64z" fill="#7425E0" />
          <path d="M52 106l18 20 18-20" fill="#fff" />
          <path d="M52 106l18 24" stroke="#5b1db3" strokeWidth="3" fill="none" />
        </g>
      );
    case "consultant":
      return (
        <g>
          <path d="M16 168C16 122 40 104 70 104s54 18 54 64z" fill="#cfc2ea" />
          <path d="M54 106l16 22 16-22z" fill="#fff" />
        </g>
      );
    default:
      return null;
  }
}

function renderCharacterHairAndGear(id: string) {
  switch (id) {
    case "lawyer":
      return (
        <path
          d="M42 56c2-22 40-30 56-6 0-16-18-24-30-22-16 2-26 12-26 28z"
          fill="#3b2f2a"
        />
      );
    case "doctor":
      return (
        <g>
          <path
            d="M42 60c0-22 16-30 28-30s30 8 28 30c-6-14-14-18-28-18s-22 4-28 18z"
            fill="#1d1a22"
          />
          <circle cx="70" cy="30" r="9" fill="#1d1a22" />
        </g>
      );
    case "engineer":
      return (
        <g>
          <path d="M40 52c0-22 14-30 30-30s30 8 30 30z" fill="#F2B84B" />
          <rect x="36" y="50" width="68" height="8" rx="4" fill="#e0a233" />
          <rect x="64" y="20" width="12" height="12" rx="4" fill="#e0a233" />
        </g>
      );
    case "entrepreneur":
      return (
        <path
          d="M44 54c4-20 48-26 54 0-8-8-22-12-30-10-10 0-20 4-24 10z"
          fill="#1d1a22"
        />
      );
    case "consultant":
      return (
        <g>
          {/* Spectacles */}
          <circle cx="59" cy="63" r="7" fill="none" stroke="#24202B" strokeWidth="2" />
          <circle cx="81" cy="63" r="7" fill="none" stroke="#24202B" strokeWidth="2" />
          <path d="M66 63h8" stroke="#24202B" strokeWidth="2" />
          {/* Hair */}
          <path
            d="M40 70c-6-34 20-46 38-42 16 2 28 14 22 42-2-14-8-24-30-26-22 2-26 12-30 26z"
            fill="#6b3f2a"
          />
        </g>
      );
    default:
      return null;
  }
}
