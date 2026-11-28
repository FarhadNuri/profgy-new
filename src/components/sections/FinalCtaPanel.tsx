"use client";

import React, { useRef, useState } from "react";
import clsx from "clsx";
import { siteConfig } from "@/content/site";
import { Mascot } from "@/components/living/Mascot";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useModal } from "@/components/modal/ModalProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function FinalCtaPanel() {
  const { openModal } = useModal();
  const prefersReduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [isBtnHovered, setIsBtnHovered] = useState(false);

  return (
    <div
      ref={panelRef}
      className={clsx(
        "relative overflow-hidden rounded-[32px] md:rounded-panel bg-primary text-white",
        "p-8 sm:p-14 lg:p-20 shadow-[0_30px_70px_-20px_rgba(116,37,224,0.7)]",
        "grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12 items-center"
      )}
    >
      {/* Slow 8s radial shine sweep across the panel */}
      {!prefersReduced && (
        <div
          className="absolute inset-0 pointer-events-none -z-0 opacity-40 will-change-transform"
          style={{
            background:
              "linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.28) 50%, transparent 80%)",
            animation: "panelShine 8s cubic-bezier(0.4, 0, 0.2, 1) infinite",
            backgroundSize: "200% 100%",
          }}
          aria-hidden="true"
        />
      )}

      {/* Left Column: Headline, subtext, button */}
      <div className="z-10 flex flex-col items-start">
        <h2 className="text-display-h2 text-white max-w-[10em] leading-tight font-medium tracking-[-0.045em]">
          {siteConfig.finalCta.headline}
        </h2>
        <p className="text-white/90 text-lg sm:text-[1.2rem] my-5 sm:my-6 max-w-[26em] leading-relaxed">
          {siteConfig.finalCta.body}
        </p>

        {/* Action Button: White pill with black layer slide-up on hover + magnetic pull */}
        <div
          data-cursor="cta"
          onPointerEnter={() => setIsBtnHovered(true)}
          onPointerLeave={() => setIsBtnHovered(false)}
        >
          <MagneticButton
            variant="dark"
            onClick={(e) => openModal("final-cta", (e.currentTarget as HTMLElement).getBoundingClientRect())}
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
            {siteConfig.finalCta.ctaText}
          </MagneticButton>
        </div>
      </div>

      {/* Right Column: Second Mascot Instance */}
      <div className="z-10 max-w-[280px] sm:max-w-[320px] mx-auto lg:ml-auto w-full flex justify-center">
        <div
          className={clsx(
            "w-full transition-transform duration-300",
            isBtnHovered && "-translate-y-4 scale-105"
          )}
        >
          <Mascot showSpeechBubble={false} />
        </div>
      </div>
    </div>
  );
}
