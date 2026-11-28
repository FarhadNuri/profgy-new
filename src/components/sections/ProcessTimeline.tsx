"use client";

import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { processContent, type ProcessStep } from "@/content/process";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function ProcessTimeline() {
  const prefersReduced = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [reachedSteps, setReachedSteps] = useState<boolean[]>(
    new Array(processContent.steps.length).fill(false)
  );

  useEffect(() => {
    if (prefersReduced) {
      setReachedSteps(new Array(processContent.steps.length).fill(true));
      return;
    }

    let isCancelled = false;
    let scrollTriggerInstance: { kill: () => void } | null = null;

    async function initScrollTimeline() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      if (isCancelled || !timelineRef.current || !fillRef.current) return;

      gsap.registerPlugin(ScrollTrigger);

      scrollTriggerInstance = ScrollTrigger.create({
        trigger: timelineRef.current,
        start: "top 65%",
        end: "bottom 75%",
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;

          // Fill line height calculation
          if (fillRef.current) {
            fillRef.current.style.height = `${(progress * 100).toFixed(2)}%`;
          }

          // Move the glowing spark down the line
          if (sparkRef.current) {
            sparkRef.current.style.top = `${(progress * 100).toFixed(2)}%`;
            sparkRef.current.style.opacity = progress > 0.02 && progress < 0.99 ? "1" : "0";
          }

          // Determine which steps have been reached and which is currently active
          const total = processContent.steps.length;
          const currentStep = Math.min(total - 1, Math.floor(progress * total));
          setActiveStepIndex(currentStep);

          setReachedSteps((prev) => {
            const next = [...prev];
            for (let i = 0; i < total; i++) {
              next[i] = progress >= i / (total - 0.5);
            }
            return next;
          });
        },
      });
    }

    initScrollTimeline();

    return () => {
      isCancelled = true;
      if (scrollTriggerInstance) scrollTriggerInstance.kill();
    };
  }, [prefersReduced]);

  return (
    <div ref={timelineRef} className="relative pl-14 sm:pl-[70px]">
      {/* Background timeline rail */}
      <div
        className="absolute left-[21px] top-[10px] bottom-[10px] w-[3px] rounded-full bg-white/14"
        aria-hidden="true"
      />

      {/* Dynamically filling violet progress line */}
      <div
        ref={fillRef}
        className="absolute left-[21px] top-[10px] w-[3px] rounded-full bg-primary transition-none will-change-[height]"
        style={{ height: prefersReduced ? "100%" : "0%" }}
        aria-hidden="true"
      />

      {/* Glowing Spark Dot traveling along the fill head */}
      {!prefersReduced && (
        <div
          ref={sparkRef}
          className="absolute left-[18.5px] w-2 h-2 rounded-full bg-white shadow-[0_0_12px_4px_#b48cf0] transition-opacity duration-200 pointer-events-none -translate-y-1/2 opacity-0 will-change-[top,opacity]"
          aria-hidden="true"
        />
      )}

      {/* Sequential Steps */}
      {processContent.steps.map((step: ProcessStep, idx: number) => {
        const isReached = reachedSteps[idx] || prefersReduced;
        const isActive = activeStepIndex === idx || prefersReduced;

        return (
          <div
            key={step.step}
            ref={(el) => {
              stepRefs.current[idx] = el;
            }}
            className={clsx(
              "relative pb-16 last:pb-0 transition-opacity duration-400 select-none",
              isReached ? "opacity-100" : "opacity-40",
              !isActive && isReached && "opacity-60"
            )}
          >
            {/* Step Number Circle Badge */}
            <div
              className={clsx(
                "absolute -left-14 sm:-left-[70px] top-0 w-[46px] h-[46px] rounded-full flex items-center justify-center font-extrabold text-[0.9rem]",
                "border-[3px] transition-all duration-500",
                isReached
                  ? "bg-primary border-primary text-white scale-110 shadow-glow"
                  : "bg-black border-white/20 text-ink/70"
              )}
            >
              {step.step}
            </div>

            {/* Step Content */}
            <h3 className="text-2xl sm:text-[2rem] font-medium tracking-[-0.03em] leading-tight text-ink">
              {step.title}
            </h3>
            <p className="mt-2 text-[#b9b1c7] text-base sm:text-lg leading-relaxed max-w-[30em]">
              {step.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
