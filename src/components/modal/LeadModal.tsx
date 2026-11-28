"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useModal } from "./ModalProvider";
import { LeadForm, type FocusedFieldName } from "./LeadForm";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ProfPeekProps {
  isWaving: boolean;
  focusedField: FocusedFieldName;
  hasError: boolean;
  isSubmitted: boolean;
}

function ProfPeek({ isWaving, focusedField, hasError, isSubmitted }: ProfPeekProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Random blink every 3 - 5.5 seconds
  useEffect(() => {
    let blinkTimeout: NodeJS.Timeout;
    const scheduleBlink = () => {
      const delay = 3000 + Math.random() * 2500;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 130);
      }, delay);
    };

    scheduleBlink();
    return () => clearTimeout(blinkTimeout);
  }, []);

  // Pupil offsets based on focused field
  let pupilOffsetY = 72.5;
  let pupilOffsetXLeft = 59.5;
  let pupilOffsetXRight = 83.5;

  if (focusedField === "name") {
    pupilOffsetY = 72;
    pupilOffsetXLeft = 58.5;
    pupilOffsetXRight = 82.5;
  } else if (focusedField === "email") {
    pupilOffsetY = 74;
    pupilOffsetXLeft = 59;
    pupilOffsetXRight = 83;
  } else if (focusedField === "phone") {
    pupilOffsetY = 75.5;
    pupilOffsetXLeft = 59.5;
    pupilOffsetXRight = 83.5;
  } else if (focusedField === "social") {
    pupilOffsetY = 77;
    pupilOffsetXLeft = 60;
    pupilOffsetXRight = 84;
  }

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.2 }}
      className="absolute -top-[52px] sm:-top-[60px] left-8 sm:left-12 pointer-events-none z-20 select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 140 100"
        className="w-18 sm:w-22 h-auto overflow-visible filter drop-shadow-[0_10px_30px_rgba(116,37,224,0.6)] transition-transform duration-300 ease-spring"
        style={{
          transform: hasError
            ? "rotate(-4deg) scale(0.96)"
            : isSubmitted
            ? "scale(1.06) translateY(-4px)"
            : "rotate(0deg)",
        }}
      >
        {/* Left Arm (Waving or Thumbs-up) */}
        <g
          className={`origin-[24px_58px] transform-gpu transition-transform duration-300 ease-spring ${
            isWaving ? "animate-mascot-wave" : ""
          }`}
          style={{
            transform: isSubmitted ? "rotate(-40deg)" : "rotate(0deg)",
          }}
        >
          <rect x="12" y="32" width="22" height="46" rx="11" fill="#5b1db3" />
          {isSubmitted && (
            <circle cx="23" cy="28" r="6" fill="#a874ff" />
          )}
        </g>

        {/* Peeking Head & Torso */}
        <path d="M26 95 C26 38 114 38 114 95 Z" fill="#7425E0" />

        {/* Tuft Hair */}
        <path d="M70 42c-8-10-5-22 4-30 1 9 9 12 5 22z" fill="#b48cf0" />
        <path d="M70 42c7-6 16-4 22-13-9-1-19 3-22 13z" fill="#9a63ec" />

        {/* White Face Plate */}
        <rect x="42" y="54" width="56" height="34" rx="17" fill="#ffffff" />

        {/* Eyes Layer (Squint when winced / blinking) */}
        <g
          style={{
            transform: isBlinking
              ? "scaleY(0.08)"
              : hasError
              ? "scaleY(0.4)"
              : "scaleY(1)",
            transformOrigin: "70px 70px",
            transition: "transform 100ms ease",
          }}
        >
          {/* Eye sockets */}
          <circle cx="58" cy="70" r="7" fill="#F7F5FA" />
          <circle cx="82" cy="70" r="7" fill="#F7F5FA" />

          {/* Pupils with dynamic gaze tracking */}
          <circle
            cx={pupilOffsetXLeft}
            cy={pupilOffsetY}
            r="3.5"
            fill="#24202B"
            className="transition-all duration-200 ease-out"
          />
          <circle
            cx={pupilOffsetXRight}
            cy={pupilOffsetY}
            r="3.5"
            fill="#24202B"
            className="transition-all duration-200 ease-out"
          />
        </g>

        {/* Mouth: Reacts to normal / wince / celebration */}
        {hasError ? (
          // Winced mouth
          <path
            d="M66 82q4 -3 8 0"
            stroke="#24202B"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        ) : isSubmitted ? (
          // Joyful wide smile
          <path
            d="M63 80q7 8 14 0"
            stroke="#24202B"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
          />
        ) : (
          // Gentle friendly smile
          <path
            d="M65 81q5 4 10 0"
            stroke="#24202B"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        )}
      </svg>
    </motion.div>
  );
}

export function LeadModal() {
  const { isOpen, closeModal, source, originRect } = useModal();
  const prefersReduced = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);

  const [isWaving, setIsWaving] = useState(false);
  const [focusedField, setFocusedField] = useState<FocusedFieldName>("none");
  const [hasError, setHasError] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Calculate bloom origin coordinates
  const ox = originRect?.x ?? (typeof window !== "undefined" ? window.innerWidth / 2 : 0);
  const oy = originRect?.y ?? (typeof window !== "undefined" ? window.innerHeight / 2 : 0);

  // Calculate initial card FLIP translation vector from trigger center to screen center
  const cx = typeof window !== "undefined" ? window.innerWidth / 2 : 0;
  const cy = typeof window !== "undefined" ? window.innerHeight / 2 : 0;
  const dx = ox - cx;
  const dy = oy - cy;
  const initX = Math.max(-280, Math.min(280, dx * 0.42));
  const initY = Math.max(-200, Math.min(200, dy * 0.42));

  // Touch swipe-down tracking for mobile bottom sheet
  const touchStartY = useRef<number | null>(null);

  // Focus restoration & body scroll lock (zero layout shift)
  useEffect(() => {
    if (isOpen) {
      previouslyFocusedElement.current = document.activeElement as HTMLElement;

      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      const prevOverflow = document.body.style.overflow;
      const prevPaddingRight = document.body.style.paddingRight;

      document.body.style.overflow = "hidden";
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }

      setIsWaving(true);
      const waveTimer = setTimeout(() => setIsWaving(false), 2400);

      // Focus first input field after animation settles
      const focusTimer = setTimeout(() => {
        const firstInput = dialogRef.current?.querySelector<HTMLInputElement>(
          'input[name="name"]'
        );
        firstInput?.focus();
        setFocusedField("name");
      }, 350);

      return () => {
        clearTimeout(waveTimer);
        clearTimeout(focusTimer);
        document.body.style.overflow = prevOverflow;
        document.body.style.paddingRight = prevPaddingRight;
        previouslyFocusedElement.current?.focus();
      };
    } else {
      setHasError(false);
      setIsSubmitted(false);
      setFocusedField("none");
    }
  }, [isOpen]);

  // Keyboard navigation: Escape to close and Tab focus trap
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    },
    [closeModal]
  );

  // Mobile swipe down handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchEndY - touchStartY.current;
    if (diff > 80) {
      closeModal();
    }
    touchStartY.current = null;
  };

  const titleWords = [
    { text: "Ready", isSpecial: false },
    { text: "to", isSpecial: false },
    { text: "be", isSpecial: false },
    { text: "recognized?", isSpecial: true },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-modal-title"
          aria-describedby="lead-modal-subtitle"
          onKeyDown={handleKeyDown}
          style={
            {
              "--ox": `${ox}px`,
              "--oy": `${oy}px`,
            } as React.CSSProperties
          }
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden pointer-events-auto"
        >
          {/* Ink Bloom Expanding Overlay: circle(0) -> circle(150vmax) over 700ms */}
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { clipPath: `circle(0px at ${ox}px ${oy}px)` }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : {
                    clipPath: `circle(150vmax at ${ox}px ${oy}px)`,
                    transition: {
                      duration: 0.7,
                      ease: [0.7, 0, 0.2, 1],
                    },
                  }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    clipPath: `circle(0px at ${ox}px ${oy}px)`,
                    transition: {
                      duration: 0.45,
                      ease: [0.7, 0, 0.2, 1],
                    },
                  }
            }
            onClick={closeModal}
            className="absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            {/* Dark Blurred Base Backdrop */}
            <div className="absolute inset-0 bg-[#050507]/80 backdrop-blur-[14px]" />

            {/* Violet Ink Layer (starts solid violet and cross-fades to dark glass in last 250ms) */}
            {!prefersReduced && (
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 1 }}
                transition={{
                  duration: 0.25,
                  delay: 0.45, // Cross-fade between 450ms and 700ms
                  ease: "easeOut",
                }}
                className="absolute inset-0 bg-[#7425E0] pointer-events-none"
              />
            )}
          </motion.div>

          {/* Modal Container Card (FLIP-style morph from trigger position to screen center) */}
          <motion.div
            ref={dialogRef}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.86,
                    x: initX,
                    y: initY,
                    filter: "blur(8px)",
                  }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    x: 0,
                    y: 0,
                    filter: "blur(0px)",
                    transition: {
                      type: "spring",
                      stiffness: 280,
                      damping: 26,
                      mass: 0.85,
                    },
                  }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.86,
                    x: initX * 0.6,
                    y: initY * 0.6,
                    filter: "blur(6px)",
                    transition: {
                      duration: 0.45,
                      ease: [0.7, 0, 0.2, 1],
                    },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-[560px] max-h-[88vh] sm:max-h-none overflow-y-auto sm:overflow-visible z-10 rounded-t-[32px] sm:rounded-[32px] bg-[#18132d]/95 backdrop-blur-2xl shadow-[0_25px_80px_rgba(0,0,0,0.8),0_0_60px_rgba(116,37,224,0.3)] border border-[#a874ff]/30 text-ink pb-safe pt-3 sm:pt-0 pointer-events-auto"
          >
            {/* Animated Conic Gradient Border Sweep */}
            {!prefersReduced && (
              <div
                className="absolute inset-0 rounded-[inherit] p-[1px] pointer-events-none overflow-hidden -z-10"
                aria-hidden="true"
              >
                <div
                  className="absolute -inset-[150%] animate-border-sweep opacity-70"
                  style={{
                    background:
                      "conic-gradient(from 0deg at 50% 50%, transparent 0deg, #7425E0 90deg, #d8b4fe 180deg, #f472b6 270deg, transparent 360deg)",
                  }}
                />
                <div className="w-full h-full rounded-[inherit] bg-[#18132d]" />
              </div>
            )}

            {/* Peeking Mascot Prof with Eye Tracking & Emotional Reactions */}
            <ProfPeek
              isWaving={isWaving}
              focusedField={focusedField}
              hasError={hasError}
              isSubmitted={isSubmitted}
            />

            {/* Mobile Drag Handle */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="sm:hidden flex flex-col items-center justify-center py-2 cursor-grab active:cursor-grabbing"
              aria-hidden="true"
            >
              <div className="w-12 h-1.5 bg-white/25 rounded-full" />
            </div>

            {/* Round Close Button (44px) */}
            <button
              onClick={closeModal}
              data-cursor="link"
              aria-label="Close dialog"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white/80 hover:text-white flex items-center justify-center transition-all duration-200 z-30 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Card Content Area */}
            <div className="p-6 sm:p-10 text-center">
              {/* Header Title with Masked Word Reveal */}
              <div className="mb-6 pt-2">
                <h2
                  id="lead-modal-title"
                  className="text-2xl sm:text-[2rem] font-extrabold tracking-tight text-white leading-tight"
                >
                  {titleWords.map((word, i) => (
                    <span
                      key={i}
                      className="inline-block overflow-hidden align-top pb-[0.1em] -mb-[0.1em] mr-[0.28em] last:mr-0"
                    >
                      <motion.span
                        initial={prefersReduced ? false : { y: "110%" }}
                        animate={prefersReduced ? false : { y: "0%" }}
                        transition={{
                          duration: 0.55,
                          delay: 0.22 + i * 0.055,
                          ease: [0.2, 0.7, 0.2, 1],
                        }}
                        className={
                          word.isSpecial
                            ? "inline-block bg-gradient-to-r from-[#d8b4fe] via-[#f0abfc] to-[#f472b6] bg-clip-text text-transparent animate-text-shimmer"
                            : "inline-block text-white"
                        }
                      >
                        {word.text}
                      </motion.span>
                    </span>
                  ))}
                </h2>
                <motion.p
                  id="lead-modal-subtitle"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={prefersReduced ? false : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.45, ease: "easeOut" }}
                  className="text-sm text-muted mt-2 font-medium"
                >
                  Request a call and we’ll get back to you.
                </motion.p>
              </div>

              {/* Main Form Fields */}
              <LeadForm
                onSuccess={closeModal}
                source={source}
                onFieldFocus={(field) => setFocusedField(field)}
                onErrorState={(err) => setHasError(err)}
                onSuccessState={(sub) => setIsSubmitted(sub)}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
