"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import clsx from "clsx";
import { siteConfig } from "@/content/site";
import { Mascot } from "@/components/living/Mascot";
import { FloatingCards } from "@/components/living/FloatingCards";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useModal } from "@/components/modal/ModalProvider";
import { setMascotPointing } from "@/lib/mascotStore";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";
import { getIsLiteMode, subscribeMotionBudget } from "@/lib/motionBudget";

export function Hero() {
  const { openModal } = useModal();
  const buildBtnRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();

  const words = siteConfig.hero.headline.trim().split(/\s+/);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Signature variable-font proximity effect on h1
  useEffect(() => {
    if (prefersReduced || isTouch) return;

    let isLite = getIsLiteMode();
    const unsubBudget = subscribeMotionBudget((lite) => {
      isLite = lite;
    });

    const unsubPointer = subscribePointer((state: PointerState) => {
      // In lite mode, skip variable weight proximity calculations
      if (isLite) return;

      wordRefs.current.forEach((span) => {
        if (!span) return;
        const rect = span.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(state.x - cx, state.y - cy);

        // Smooth cosine falloff within 180px radius (500 -> 800)
        if (dist < 180) {
          const ratio = Math.cos((dist / 180) * (Math.PI / 2));
          const weight = Math.round(500 + 300 * ratio);
          const spacingComp = -0.05 - (weight - 500) * 0.00005;

          span.style.fontVariationSettings = `'wght' ${weight}`;
          span.style.letterSpacing = `${spacingComp}em`;
        } else {
          span.style.fontVariationSettings = `'wght' 500`;
          span.style.letterSpacing = `-0.05em`;
        }
      });
    });

    return () => {
      unsubBudget();
      unsubPointer();
    };
  }, [prefersReduced, isTouch]);

  // Primary CTA hover/focus coordinates tracking for mascot pointing
  const handlePointerEnterBuild = () => {
    const btn = buildBtnRef.current;
    if (!btn) {
      setMascotPointing(true);
      return;
    }
    const rect = btn.getBoundingClientRect();
    setMascotPointing(true, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const handlePointerLeaveBuild = () => {
    setMascotPointing(false);
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen pt-32 pb-20 md:pt-36 md:pb-24 flex items-center overflow-hidden z-10"
    >
      {/* Section 1: Vibrant Ambient Purple Gradient */}
      <div
        className="absolute inset-0 pointer-events-none -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute rounded-full blur-[80px] opacity-80 will-change-transform animate-aurora-drift-1"
          style={{
            width: "740px",
            height: "620px",
            left: "14%",
            top: "20%",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at center, rgba(116, 37, 224, 0.6) 0%, rgba(91, 29, 179, 0.25) 45%, transparent 70%)",
          }}
        />
        <div
          className="absolute rounded-full blur-[90px] opacity-60 will-change-transform animate-aurora-drift-2"
          style={{
            width: "600px",
            height: "500px",
            right: "2%",
            top: "38%",
            background:
              "radial-gradient(ellipse at center, rgba(168, 116, 255, 0.35) 0%, rgba(116, 37, 224, 0.15) 50%, transparent 70%)",
          }}
        />
      </div>
      <div className="max-w-[1180px] mx-auto px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-12 items-center">
          {/* Left Column: Headlines & Conversion Actions */}
          <div className="flex flex-col items-start z-10">
            {/* The ONLY H1 on the page — Server rendered & immediately visible for instant LCP */}
            <h1
              ref={headlineRef}
              className="text-display-h1 tracking-[-0.05em] leading-[0.98] font-medium text-ink max-w-[15ch]"
            >
              {words.map((word, i) => (
                <span
                  key={i}
                  className="inline-block overflow-hidden align-top pb-[0.1em] -mb-[0.1em] mr-[0.25em] last:mr-0"
                >
                  <span
                    ref={(el) => {
                      wordRefs.current[i] = el;
                    }}
                    className="inline-block transition-transform duration-850 ease-reveal"
                    style={{
                      fontVariationSettings: "'wght' 500",
                      willChange: "font-variation-settings, transform",
                    }}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>

            {/* Lead paragraph */}
            <p className="mt-6 sm:mt-7 text-muted text-lg sm:text-[1.2rem] leading-relaxed max-w-[30em]">
              {siteConfig.hero.lead}
            </p>

            {/* Primary & Secondary Call To Actions */}
            <div className="mt-8 sm:mt-9 flex flex-wrap items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              {/* Primary Magnetic CTA */}
              <div
                ref={buildBtnRef}
                data-cursor="cta"
                onPointerEnter={handlePointerEnterBuild}
                onPointerLeave={handlePointerLeaveBuild}
                onFocus={handlePointerEnterBuild}
                onBlur={handlePointerLeaveBuild}
              >
                <MagneticButton
                  id="build"
                  onClick={(e) => openModal("hero", (e.currentTarget as HTMLElement).getBoundingClientRect())}
                  icon={
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-[18px] h-[18px]"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  }
                >
                  {siteConfig.hero.primaryCta.text}
                </MagneticButton>
              </div>

              {/* Secondary CTA (Explore Our Work) */}
              <Link
                href="#work"
                data-cursor="link"
                className={clsx(
                  "inline-flex items-center justify-center px-6 sm:px-7 py-3.5 sm:py-4 rounded-btn font-semibold text-base",
                  "border-2 border-ink text-ink hover:border-primary hover:text-white transition-all duration-200 active:scale-[0.97]"
                )}
              >
                {siteConfig.hero.secondaryCta.text}
              </Link>
            </div>
          </div>

          {/* Right Column: Stage Container (Blob, Floating Cards & Mascot "Prof") */}
          <div className="relative aspect-[1/1.05] max-w-[520px] w-full mx-auto lg:ml-auto mt-6 lg:mt-0 flex items-center justify-center">
            {/* Morphing ambient blob behind Prof */}
            <div
              className="absolute inset-[8%_6%_6%_8%] bg-surface-soft rounded-[58%_42%_55%_45%_/_48%_55%_45%_52%] animate-blob will-change-transform -z-0 opacity-80"
              aria-hidden="true"
            />

            {/* Floating asset drafts cards */}
            <FloatingCards />

            {/* Mascot "Prof" */}
            <div className="absolute left-[18%] right-[18%] bottom-[4%] z-10">
              <Mascot showSpeechBubble={true} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom glowing divider line */}
      <div
        className="absolute left-1/2 bottom-0 w-[min(640px,80%)] h-[1px] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#b48cf0] to-transparent shadow-[0_0_44px_8px_rgba(116,37,224,0.6)] pointer-events-none"
        aria-hidden="true"
      />
    </section>
  );
}
