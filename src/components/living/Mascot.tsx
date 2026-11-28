"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import clsx from "clsx";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import {
  subscribeMascotState,
  subscribeMascotPointing,
  subscribeSpeechOverride,
  subscribeMascotWave,
  subscribeMascotSpin,
  type MascotState,
  type PointingTarget,
} from "@/lib/mascotStore";
import { siteConfig } from "@/content/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";

export interface MascotProps {
  className?: string;
  showSpeechBubble?: boolean;
}

export function Mascot({ className = "", showSpeechBubble = true }: MascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPupilRef = useRef<SVGCircleElement>(null);
  const rightPupilRef = useRef<SVGCircleElement>(null);
  const armRightRef = useRef<SVGGElement>(null);
  const mascotSvgRef = useRef<SVGSVGElement>(null);

  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();

  const [mascotState, setMascotState] = useState<MascotState>("active");
  const [isPointing, setIsPointing] = useState(false);
  const [pointingTarget, setPointingTarget] = useState<PointingTarget | undefined>(undefined);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(true);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [speechOverride, setSpeechOverrideState] = useState<string | null>(null);
  const [isWaving, setIsWaving] = useState(true);

  // Triple-click tracking ref
  const clickCountRef = useRef<number>(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  // First-visit vs Return-visit sequence detection
  useEffect(() => {
    try {
      const seen = localStorage.getItem("profgy_seen");
      if (seen) {
        setIsFirstVisit(false);
        setIsWaving(false);
        const timer = setTimeout(() => setBubbleVisible(true), 300);
        return () => clearTimeout(timer);
      } else {
        localStorage.setItem("profgy_seen", "true");
        setIsFirstVisit(true);
        const waveTimer = setTimeout(() => setIsWaving(false), 2000);
        const bubbleTimer = setTimeout(() => setBubbleVisible(true), 1200);
        return () => {
          clearTimeout(waveTimer);
          clearTimeout(bubbleTimer);
        };
      }
    } catch {
      setBubbleVisible(true);
    }
  }, []);

  // Listen to Mascot Store (states, pointing, speech override, wave, spin)
  useEffect(() => {
    const unsubState = subscribeMascotState((s) => setMascotState(s));
    const unsubPointing = subscribeMascotPointing((pointing, target) => {
      setIsPointing(pointing);
      setPointingTarget(target);
    });
    const unsubSpeech = subscribeSpeechOverride((msg) => {
      setSpeechOverrideState(msg);
      if (msg) setBubbleVisible(true);
    });
    const unsubWave = subscribeMascotWave(() => {
      setIsWaving(true);
      setTimeout(() => setIsWaving(false), 1400);
    });
    const unsubSpin = subscribeMascotSpin(() => {
      setIsSpinning(true);
      setTimeout(() => setIsSpinning(false), 850);
    });

    return () => {
      unsubState();
      unsubPointing();
      unsubSpeech();
      unsubWave();
      unsubSpin();
    };
  }, []);

  // Random blinking loop (every 2.5 - 6.0 seconds when not asleep)
  useEffect(() => {
    if (prefersReduced || mascotState === "asleep") return;

    let timeoutId: NodeJS.Timeout;

    const scheduleBlink = () => {
      const nextInterval = 2500 + Math.random() * 3500;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 130);
      }, nextInterval);
    };

    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, [prefersReduced, mascotState]);

  // Pointer tracking: eyes, head tilt, and proximity cheeks
  useEffect(() => {
    if (prefersReduced || isTouch || mascotState === "asleep") return;

    let currentTilt = 0;

    const unsubscribe = subscribePointer((state: PointerState) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Distance to cursor
      const distToCursor = Math.hypot(state.x - centerX, state.y - centerY);
      setIsNear(distToCursor < 200);

      // Head tilt: rotate up to 4 degrees toward cursor nx
      const targetTilt = state.nx * 4;
      currentTilt += (targetTilt - currentTilt) * 0.1;

      if (mascotSvgRef.current) {
        mascotSvgRef.current.style.transform = `rotate(${currentTilt.toFixed(2)}deg)`;
      }

      // Eye pupil calculations
      const targetX = isPointing && pointingTarget ? pointingTarget.x : state.x;
      const targetY = isPointing && pointingTarget ? pointingTarget.y : state.y;

      const updatePupil = (pupilEl: SVGCircleElement | null, eyeOffsetRatioX: number) => {
        if (!pupilEl) return;
        const eyeX = rect.left + rect.width * eyeOffsetRatioX;
        const eyeY = rect.top + rect.height * 0.55;

        const dx = targetX - eyeX;
        const dy = targetY - eyeY;
        const angle = Math.atan2(dy, dx);
        const distance = Math.min(5, Math.hypot(dx, dy) / 35);

        const px = Math.cos(angle) * distance;
        const py = Math.sin(angle) * distance;

        pupilEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      };

      updatePupil(leftPupilRef.current, 0.4);
      updatePupil(rightPupilRef.current, 0.6);
    });

    return unsubscribe;
  }, [prefersReduced, isTouch, isPointing, pointingTarget, mascotState]);

  // Click & Triple-Click Reaction
  const handleMascotClick = useCallback(() => {
    // Increment click counter
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);

    if (clickCountRef.current >= 3) {
      // Easter egg: Triple-click 360 spin
      clickCountRef.current = 0;
      setIsSpinning(true);
      setSpeechOverrideState("Triple-click! You found my secret routine.");
      setBubbleVisible(true);
      setTimeout(() => {
        setIsSpinning(false);
        setSpeechOverrideState(null);
      }, 1600);
      return;
    }

    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 450);

    if (isHopping) return;
    setIsHopping(true);
    setBubbleVisible(true);

    const quotes = siteConfig.hero.mascotQuotes;
    setQuoteIndex((prev) => (prev + 1) % quotes.length);

    setTimeout(() => setIsHopping(false), 450);
  }, [isHopping]);

  const currentSpeech =
    speechOverride !== null
      ? speechOverride
      : siteConfig.hero.mascotQuotes[quoteIndex] || siteConfig.hero.speechBubble;

  return (
    <div
      ref={containerRef}
      data-cursor="prof"
      className={clsx("relative select-none", className)}
      role="img"
      aria-label="Prof, the ProfGy mascot"
    >
      {/* Floating Z Z Z Glyphs when asleep */}
      {mascotState === "asleep" && (
        <div
          className="absolute -top-10 left-[48%] pointer-events-none z-30 flex flex-col items-center animate-fade-in"
          aria-hidden="true"
        >
          <span className="text-primary text-xs font-bold animate-bounce opacity-70">z</span>
          <span className="text-[#b48cf0] text-sm font-bold animate-bounce opacity-85 -mt-1 ml-3 delay-150">
            z
          </span>
          <span className="text-white text-base font-extrabold animate-bounce opacity-95 -mt-1 ml-6 delay-300">
            Z
          </span>
        </div>
      )}

      {/* Speech Bubble */}
      {showSpeechBubble && (
        <div
          className={clsx(
            "absolute z-20 -left-2 top-[4%] text-white font-semibold text-[0.95rem] leading-snug px-4 py-3 rounded-[20px_20px_20px_4px]",
            "bg-white/15 border border-white/30 backdrop-blur-md shadow-2xl transition-all duration-400 ease-spring pointer-events-auto cursor-pointer",
            bubbleVisible
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-75 translate-y-2 pointer-events-none"
          )}
          onClick={handleMascotClick}
          title="Click Prof for a fresh thought"
        >
          {currentSpeech}
        </div>
      )}

      {/* Interactive Mascot SVG Canvas */}
      <div
        onClick={handleMascotClick}
        className={clsx(
          "cursor-pointer transition-transform duration-500 will-change-transform",
          isHopping && "-translate-y-5 scale-105",
          isSpinning && "rotate-[360deg] scale-110 duration-700",
          isFirstVisit && "animate-mascot-drop"
        )}
      >
        <svg
          ref={mascotSvgRef}
          viewBox="0 0 200 230"
          className={clsx(
            "w-full h-auto overflow-visible filter drop-shadow-[0_24px_50px_rgba(116,37,224,0.55)] transition-transform duration-300 ease-spring",
            !prefersReduced && mascotState !== "asleep" && "animate-mascot-bob",
            mascotState === "asleep" && "opacity-80"
          )}
        >
          {/* Ground drop shadow */}
          <ellipse cx="100" cy="218" rx="58" ry="8" fill="rgba(36,32,43,0.18)" />

          {/* Left Arm (Waving) */}
          <g
            className={clsx(
              "transform-gpu origin-[29px_120px] transition-transform duration-300",
              isWaving && !prefersReduced && "animate-mascot-wave"
            )}
          >
            <rect x="14" y="112" width="30" height="66" rx="15" fill="#5b1db3" />
          </g>

          {/* Right Arm (Pointing toward primary CTA) */}
          <g
            ref={armRightRef}
            className="transform-gpu origin-[171px_120px] transition-transform duration-500 ease-spring"
            style={{
              transform: isPointing ? "rotate(-70deg)" : "rotate(0deg)",
            }}
          >
            <rect x="156" y="112" width="30" height="66" rx="15" fill="#5b1db3" />
          </g>

          {/* Torso & Head with idle breath */}
          <g
            className={
              !prefersReduced && mascotState !== "asleep"
                ? "animate-mascot-breath origin-[100px_140px]"
                : ""
            }
          >
            <rect x="36" y="70" width="128" height="140" rx="64" fill="#7425E0" />

            {/* Specular body highlight */}
            <ellipse
              cx="78"
              cy="96"
              rx="22"
              ry="11"
              fill="#fff"
              opacity="0.18"
              transform="rotate(-25 78 96)"
            />

            {/* Purple Tuft Hair */}
            <path d="M100 70c-12-14-8-34 6-46 2 14 14 18 8 34z" fill="#b48cf0" />
            <path d="M100 70c10-8 22-6 30-18-12-2-26 4-30 18z" fill="#9a63ec" />

            {/* White Face Plate */}
            <rect x="56" y="100" width="88" height="58" rx="29" fill="#ffffff" />

            {/* Eyes & Pupils Layer */}
            <g
              style={{
                transform:
                  mascotState === "asleep"
                    ? "scaleY(0.08)"
                    : mascotState === "sleepy"
                    ? "scaleY(0.4)"
                    : isBlinking
                    ? "scaleY(0.05)"
                    : "none",
                transformOrigin: "100px 128px",
                transition: "transform 100ms ease",
              }}
            >
              {/* Eye sockets */}
              <circle cx="80" cy="128" r="12" fill="#F7F5FA" />
              <circle cx="120" cy="128" r="12" fill="#F7F5FA" />

              {/* Pupils (Dizzy spinning or normal tracking) */}
              <g className={mascotState === "dizzy" ? "animate-spin origin-[100px_128px]" : ""}>
                <circle ref={leftPupilRef} cx="80" cy="128" r="6" fill="#24202B" />
                <circle ref={rightPupilRef} cx="120" cy="128" r="6" fill="#24202B" />
              </g>
            </g>

            {/* Friendly Smile */}
            <path
              d="M90 146q10 8 20 0"
              stroke="#24202B"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Cheeks with proximity glow */}
            <circle
              cx="64"
              cy="144"
              r={isNear ? 6.5 : 5}
              fill="#f3d9ff"
              className="transition-all duration-300"
              style={{
                filter: isNear ? "drop-shadow(0 0 4px #e09aff)" : "none",
                opacity: isNear ? 1 : 0.8,
              }}
            />
            <circle
              cx="136"
              cy="144"
              r={isNear ? 6.5 : 5}
              fill="#f3d9ff"
              className="transition-all duration-300"
              style={{
                filter: isNear ? "drop-shadow(0 0 4px #e09aff)" : "none",
                opacity: isNear ? 1 : 0.8,
              }}
            />

            {/* Bottom Torso Accent Bar */}
            <rect x="64" y="176" width="72" height="8" rx="4" fill="#ffffff" opacity="0.22" />
          </g>
        </svg>
      </div>
    </div>
  );
}
