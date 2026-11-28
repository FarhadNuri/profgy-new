"use client";

import { useEffect, useRef } from "react";
import { subscribePointer, type PointerState } from "@/lib/pointer";
import { subscribeScrollVelocity } from "@/lib/motion";
import {
  setMascotState,
  getMascotState,
  setSpeechOverride,
  triggerMascotWave,
  type MascotState,
} from "@/lib/mascotStore";
import { startMotionBudgetMonitor, stopMotionBudgetMonitor } from "@/lib/motionBudget";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function IdleDirector() {
  const prefersReduced = useReducedMotion();
  const lastInputAt = useRef<number>(Date.now());
  const fastScrollStart = useRef<number | null>(null);
  const originalTitleRef = useRef<string>("");
  const keySequenceRef = useRef<string>("");

  // 1. Time-aware Greeting
  useEffect(() => {
    const hour = new Date().getHours();
    let greeting = "Hi, I’m Prof. Let’s make you visible.";

    if (hour >= 5 && hour < 12) {
      greeting = "Good morning. Let’s make you visible.";
    } else if (hour >= 12 && hour < 18) {
      greeting = "Good afternoon. Let’s make you visible.";
    } else if (hour >= 18 && hour < 23) {
      greeting = "Good evening. Let’s make you visible.";
    } else {
      greeting = "Working late? Same.";
    }

    setSpeechOverride(greeting);
    const clearTimer = setTimeout(() => {
      setSpeechOverride(null);
    }, 4500);

    return () => clearTimeout(clearTimer);
  }, []);

  // 2. Motion Budget Monitor
  useEffect(() => {
    startMotionBudgetMonitor();
    return () => stopMotionBudgetMonitor();
  }, []);

  // 3. Tab Return Delight (friendly title change while hidden, restore on return)
  useEffect(() => {
    if (typeof document === "undefined") return;

    originalTitleRef.current = document.title;

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        document.title = "Prof is waiting…";
      } else {
        if (originalTitleRef.current) {
          document.title = originalTitleRef.current;
        }
        // Visitor returns: quick wave and wake up
        triggerMascotWave();
        setMascotState("active");
        lastInputAt.current = Date.now();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // 4. Easter Egg: Typing "hello" anywhere
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key.length === 1 && key >= "a" && key <= "z") {
        keySequenceRef.current = (keySequenceRef.current + key).slice(-5);
        if (keySequenceRef.current === "hello") {
          triggerMascotWave();
          setSpeechOverride("Hello there! Great to meet you.");
          setTimeout(() => setSpeechOverride(null), 3500);
          keySequenceRef.current = "";
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // 5. Shared Pointer & Scroll Input Registration for State Machine
  useEffect(() => {
    const registerInput = () => {
      const prevState = getMascotState();
      lastInputAt.current = Date.now();

      // If waking from sleep or sleepy
      if (prevState === "asleep" || prevState === "sleepy") {
        setMascotState("wake");
        setSpeechOverride("!");
        setTimeout(() => {
          setSpeechOverride(null);
          setMascotState("active");
        }, 700);
      } else if (prevState !== "wake" && prevState !== "dizzy") {
        setMascotState("active");
      }
    };

    const unsubPointer = subscribePointer((state: PointerState) => {
      if (state.speed > 0.05) {
        registerInput();
      }
    });

    const unsubScroll = subscribeScrollVelocity((vel: number) => {
      const absVel = Math.abs(vel);
      if (absVel > 0.5) {
        registerInput();
      }

      // Dizzy detection: high scroll velocity for > 600ms
      if (!prefersReduced && absVel > 18) {
        const now = Date.now();
        if (!fastScrollStart.current) {
          fastScrollStart.current = now;
        } else if (now - fastScrollStart.current > 600) {
          setMascotState("dizzy");
          setSpeechOverride("Whoa... that's fast!");
          setTimeout(() => {
            setSpeechOverride(null);
            setMascotState("active");
            fastScrollStart.current = null;
          }, 1500);
        }
      } else {
        fastScrollStart.current = null;
      }
    });

    return () => {
      unsubPointer();
      unsubScroll();
    };
  }, [prefersReduced]);

  // 6. Idle State Machine Tick (runs every 500ms)
  useEffect(() => {
    const timer = setInterval(() => {
      const currentState = getMascotState();
      if (currentState === "wake" || currentState === "dizzy") return;

      const idleMs = Date.now() - lastInputAt.current;

      if (idleMs >= 25000) {
        if (currentState !== "asleep") {
          setMascotState("asleep");
          setSpeechOverride("Zzz…");
        }
      } else if (idleMs >= 12000) {
        if (currentState !== "sleepy") {
          setMascotState("sleepy");
          setSpeechOverride("Getting quiet around here… *yawn*");
        }
      } else if (idleMs >= 4000) {
        if (currentState !== "idle") {
          setMascotState("idle");
        }
      } else {
        if (currentState !== "active") {
          setMascotState("active");
        }
      }
    }, 500);

    return () => clearInterval(timer);
  }, []);

  return null;
}
