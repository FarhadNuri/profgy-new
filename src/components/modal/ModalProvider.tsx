"use client";

import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from "react";
import {
  initModalTrigger,
  markModalManualOpened,
  markModalDismissed,
} from "@/lib/modalTrigger";
import { getLenis } from "@/lib/motion";

export interface OriginPoint {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export interface ModalContextType {
  isOpen: boolean;
  source: string;
  originRect: OriginPoint | null;
  open: (source?: string, originRect?: DOMRect | OriginPoint | null) => void;
  close: () => void;
  openModal: (source?: string, originRect?: DOMRect | OriginPoint | null) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState<string>("direct");
  const [originRect, setOriginRect] = useState<OriginPoint | null>(null);

  const isOpenRef = useRef(false);
  isOpenRef.current = isOpen;

  const open = useCallback(
    (newSource = "direct", rect?: DOMRect | OriginPoint | null) => {
      setSource(newSource);

      if (rect) {
        const rx = "left" in rect ? (rect as DOMRect).left : (rect as OriginPoint).x;
        const ry = "top" in rect ? (rect as DOMRect).top : (rect as OriginPoint).y;
        const rw = rect.width || 0;
        const rh = rect.height || 0;
        setOriginRect({
          x: rx + rw / 2,
          y: ry + rh / 2,
          width: rw,
          height: rh,
        });
      } else if (typeof window !== "undefined") {
        // Fallback to screen center for programmatic or anchor calls
        setOriginRect({
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          width: 0,
          height: 0,
        });
      } else {
        setOriginRect(null);
      }

      if (newSource !== "nudge") {
        markModalManualOpened();
      }

      setIsOpen(true);
      // Pause Lenis smooth scroll while modal is active
      getLenis()?.stop();
    },
    []
  );

  const close = useCallback(() => {
    setIsOpen(false);
    // Resume Lenis smooth scroll
    getLenis()?.start();
    // Record dismiss timestamp
    markModalDismissed();
  }, []);

  // Initialize auto-open nudge listener on mount
  useEffect(() => {
    const cleanup = initModalTrigger({
      onTrigger: (src) => open(src),
      isModalOpen: () => isOpenRef.current,
    });
    return cleanup;
  }, [open]);

  return (
    <ModalContext.Provider
      value={{
        isOpen,
        source,
        originRect,
        open,
        close,
        openModal: open,
        closeModal: close,
      }}
    >
      {children}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
}
