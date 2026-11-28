"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsTouch } from "@/hooks/useIsTouch";
import { setLenisInstance, setScrollVelocity } from "@/lib/motion";

let isScrollTriggerRegistered = false;

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();

  useEffect(() => {
    // If reduced motion is requested or user is on a touch device, use native scroll
    if (prefersReduced || isTouch) {
      setLenisInstance(null);
      setScrollVelocity(0);
      return;
    }

    let isCancelled = false;
    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;
    let gsapModule: typeof import("gsap") | null = null;

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href) return;

      // Clicking Home / Logo when on homepage
      if (href === "/" && window.location.pathname === "/") {
        e.preventDefault();
        lenis?.scrollTo(0);
        return;
      }

      // Check for in-page anchors like #who or /#who when on homepage
      const isHash = href.startsWith("#") && href.length > 1;
      const isHomeHash = href.startsWith("/#") && href.length > 2 && window.location.pathname === "/";

      if (isHash || isHomeHash) {
        const hashId = isHash ? href : href.slice(1);
        try {
          const el = document.querySelector(hashId);
          if (el) {
            e.preventDefault();
            lenis?.scrollTo(el as HTMLElement, { offset: -80 });
            history.pushState(null, "", hashId);
          }
        } catch {
          // Fallback to default browser navigation
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);

    async function initScroll() {
      // Dynamic import ensures GSAP and ScrollTrigger are not in the initial bundle
      // for users with prefers-reduced-motion
      const [gsapPkg, scrollTriggerPkg] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      if (isCancelled) return;

      const { gsap } = gsapPkg;
      const { ScrollTrigger } = scrollTriggerPkg;
      gsapModule = gsapPkg;

      if (!isScrollTriggerRegistered) {
        gsap.registerPlugin(ScrollTrigger);
        isScrollTriggerRegistered = true;
      }

      lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        touchMultiplier: 1.5,
      });

      setLenisInstance(lenis);

      // Connect Lenis to ScrollTrigger and track velocity
      lenis.on("scroll", (e: { velocity: number }) => {
        ScrollTrigger.update();
        setScrollVelocity(e.velocity || 0);
      });

      // Single shared rAF ticker loop via GSAP
      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);

      // Force recalculation of scroll height & trigger offsets once initialized
      ScrollTrigger.refresh();
    }

    initScroll();

    return () => {
      isCancelled = true;
      document.removeEventListener("click", handleAnchorClick);
      if (tickerCallback && gsapModule) {
        gsapModule.gsap.ticker.remove(tickerCallback);
      }
      if (lenis) {
        lenis.destroy();
        setLenisInstance(null);
      }
      setScrollVelocity(0);
    };
  }, [prefersReduced, isTouch]);

  return <>{children}</>;
}
