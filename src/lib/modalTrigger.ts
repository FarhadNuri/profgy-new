/**
 * Modal Auto-Open Scroll Trigger Engine ("Nudge")
 * Strictly enforces all rules from docs/PROJECT_BRIEF.md & Prompt 9:
 * - Scrolled past hero (+35% viewport height) OR >= 25% of page height
 * - Minimum 6 seconds on page
 * - Intent check: user-driven scroll (wheel, touch, arrow/space keys)
 * - Frequency: Max once per session
 * - After dismiss: Do not show again for 7 days
 * - After submit: Never show again
 * - Do not trigger if modal is open, mobile menu is open, input is focused, or on /privacy or /terms
 * - Dev override: ?modal=force bypasses checks in development
 */

const STORAGE_KEYS = {
  SUBMITTED: "profgy_lead_submitted",
  DISMISSED_UNTIL: "profgy_modal_dismissed_until",
  SEEN_SESSION: "profgy_modal_seen",
  MANUAL_OPEN: "profgy_modal_manual_opened",
} as const;

const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MIN_TIME_ON_PAGE_MS = 6000; // 6 seconds

export function markModalSeen(): void {
  try {
    sessionStorage.setItem(STORAGE_KEYS.SEEN_SESSION, "true");
  } catch {
    // Ignore storage quota/permission issues
  }
}

export function markModalDismissed(): void {
  try {
    const until = Date.now() + DISMISS_COOLDOWN_MS;
    localStorage.setItem(STORAGE_KEYS.DISMISSED_UNTIL, until.toString());
  } catch {
    // Ignore storage issues
  }
}

export function markLeadSubmitted(): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBMITTED, "true");
  } catch {
    // Ignore storage issues
  }
}

export function markModalManualOpened(): void {
  try {
    sessionStorage.setItem(STORAGE_KEYS.MANUAL_OPEN, "true");
    sessionStorage.setItem(STORAGE_KEYS.SEEN_SESSION, "true");
  } catch {
    // Ignore storage issues
  }
}

export interface ModalTriggerOptions {
  onTrigger: (source: "nudge") => void;
  isModalOpen: () => boolean;
}

export function initModalTrigger({ onTrigger, isModalOpen }: ModalTriggerOptions): () => void {
  if (typeof window === "undefined") return () => {};

  // Check dev force override (?modal=force)
  const isDev = process.env.NODE_ENV !== "production";
  const urlParams = new URLSearchParams(window.location.search);
  const forceTrigger = isDev && urlParams.get("modal") === "force";

  if (forceTrigger) {
    const timer = setTimeout(() => {
      onTrigger("nudge");
    }, 800);
    return () => clearTimeout(timer);
  }

  // Pre-conditions check
  try {
    // Submitted leads never see the nudge again
    if (localStorage.getItem(STORAGE_KEYS.SUBMITTED) === "true") {
      return () => {};
    }

    // Dismissed within last 7 days
    const dismissedUntil = parseInt(localStorage.getItem(STORAGE_KEYS.DISMISSED_UNTIL) || "0", 10);
    if (Date.now() < dismissedUntil) {
      return () => {};
    }

    // Already seen in this session
    if (sessionStorage.getItem(STORAGE_KEYS.SEEN_SESSION) === "true") {
      return () => {};
    }

    // Manually opened previously in this session
    if (sessionStorage.getItem(STORAGE_KEYS.MANUAL_OPEN) === "true") {
      return () => {};
    }
  } catch {
    // If storage is unavailable, continue
  }

  const startTime = Date.now();
  let userInitiatedScroll = false;
  let triggered = false;

  // Track intentional user interaction
  const onUserInteraction = () => {
    userInitiatedScroll = true;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (["ArrowDown", "PageDown", "Space"].includes(e.code)) {
      userInitiatedScroll = true;
    }
  };

  window.addEventListener("wheel", onUserInteraction, { passive: true });
  window.addEventListener("touchmove", onUserInteraction, { passive: true });
  window.addEventListener("keydown", onKeyDown, { passive: true });

  const checkScrollTrigger = () => {
    if (triggered) return;

    // Must be user-driven scroll
    if (!userInitiatedScroll) return;

    // Minimum time on page check (6s)
    if (Date.now() - startTime < MIN_TIME_ON_PAGE_MS) return;

    // Check if modal is already open
    if (isModalOpen()) return;

    // Check if URL is privacy or terms
    const path = window.location.pathname;
    if (path === "/privacy" || path === "/terms") return;

    // Check if input/select/textarea is currently focused
    const activeEl = document.activeElement;
    if (
      activeEl &&
      ["INPUT", "TEXTAREA", "SELECT"].includes(activeEl.tagName)
    ) {
      return;
    }

    // Check if mobile navigation menu is open
    const isMobileMenuOpen = document.body.classList.contains("mobile-menu-open") ||
      document.querySelector('[data-mobile-menu-open="true"]') !== null;
    if (isMobileMenuOpen) return;

    // Check scroll distance:
    // Option A: 25% of total document height
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    ) - window.innerHeight;
    const scrollRatio = docHeight > 0 ? window.scrollY / docHeight : 0;
    const reached25Percent = scrollRatio >= 0.25;

    // Option B: 35% viewport height past the hero section
    const heroEl = document.getElementById("hero") || document.querySelector("section");
    let pastHero = false;
    if (heroEl) {
      const heroBottom = heroEl.offsetTop + heroEl.offsetHeight;
      if (window.scrollY > heroBottom + window.innerHeight * 0.35) {
        pastHero = true;
      }
    }

    if (reached25Percent || pastHero) {
      triggered = true;
      markModalSeen();
      cleanupListeners();
      onTrigger("nudge");
    }
  };

  window.addEventListener("scroll", checkScrollTrigger, { passive: true });

  // Periodically check in case user is already scrolled and 6s timer just elapsed
  const intervalId = setInterval(checkScrollTrigger, 1000);

  function cleanupListeners() {
    window.removeEventListener("wheel", onUserInteraction);
    window.removeEventListener("touchmove", onUserInteraction);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("scroll", checkScrollTrigger);
    clearInterval(intervalId);
  }

  return cleanupListeners;
}
