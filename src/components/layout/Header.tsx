"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import clsx from "clsx";
import { siteConfig } from "@/content/site";
import { useModal } from "@/components/modal/ModalProvider";

export function Header() {
  const { openModal } = useModal();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Darker glass nav background after 20px scroll (matches reference header.s)
      setIsScrolled(currentScrollY > 20);

      // Hide on scroll down past 100px, show on scroll up (transform only)
      if (currentScrollY > 100 && currentScrollY > lastScrollY && !isMobileMenuOpen) {
        setIsHidden(true);
      } else {
        setIsHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobileMenuOpen]);

  // Section observer for active link highlighting
  useEffect(() => {
    const sectionIds = ["hero", "who", "what", "proc", "work", "why"];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { threshold: 0.3 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  const toggleMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <header
      id="hd"
      className={clsx(
        "fixed top-0 left-0 right-0 z-50 pt-[calc(env(safe-area-inset-top,0px)+12px)] transition-transform duration-350 ease-reveal",
        isHidden ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="max-w-[1180px] mx-auto px-6">
        <div
          className={clsx(
            "h-16 flex items-center justify-between border border-line rounded-[18px] px-2.5 pl-5 transition-all duration-300",
            isScrolled
              ? "bg-[rgba(24,18,36,0.75)] shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)]"
              : "bg-[rgba(255,255,255,0.07)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]",
            "backdrop-blur-[20px] backdrop-saturate-[1.5]"
          )}
        >
          {/* Logo Mark + Wordmark */}
          <Link
            href="/"
            onClick={closeMenu}
            className="group flex items-center gap-2 font-extrabold text-[1.45rem] tracking-[-0.04em] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <i
              className="w-[26px] h-[26px] rounded-[9px_9px_9px_3px] bg-primary block transition-transform duration-400 group-hover:-rotate-12 group-hover:scale-110 shadow-glow"
              aria-hidden="true"
            />
            <span>{siteConfig.name}</span>
          </Link>

          {/* Desktop Nav Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-[0.95rem] font-semibold">
            {siteConfig.navigation.map((item) => {
              const targetId = item.href.replace(/^\/?#/, "");
              const isActive = activeSection === targetId;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "relative py-1 transition-colors",
                    isActive ? "text-white" : "text-ink/80 hover:text-white",
                    // Custom directional underline animation matching reference
                    "after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-primary after:transition-transform after:duration-350",
                    isActive
                      ? "after:scale-x-100 after:origin-left"
                      : "after:scale-x-0 after:origin-right hover:after:scale-x-100 hover:after:origin-left"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Let's Talk CTA */}
            <button
              onClick={(e) => openModal("header", e.currentTarget.getBoundingClientRect())}
              data-cursor="cta"
              className="group/btn relative overflow-hidden inline-flex items-center gap-2 font-semibold font-ui rounded-btn px-5 py-2.5 text-sm bg-white text-black transition-all duration-200 hover:text-white hover:-translate-y-0.5 hover:shadow-glow active:scale-[0.94]"
            >
              <span
                className="absolute inset-0 bg-primary translate-y-[101%] group-hover/btn:translate-y-0 transition-transform duration-350 ease-reveal -z-0"
                aria-hidden="true"
              />
              <span className="relative z-10">Let’s Talk</span>
            </button>
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden flex flex-col justify-center items-center w-11 h-11 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
          >
            <span
              className={clsx(
                "block h-[2px] w-6 bg-ink transition-transform duration-300",
                isMobileMenuOpen ? "rotate-45 translate-y-[4px]" : "mb-1.5"
              )}
            />
            <span
              className={clsx(
                "block h-[2px] w-6 bg-ink transition-transform duration-300",
                isMobileMenuOpen ? "-rotate-45 -translate-y-[4px]" : ""
              )}
            />
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        <div
          className={clsx(
            "md:hidden fixed left-0 right-0 top-[calc(76px+env(safe-area-inset-top,0px))] bg-canvas/95 backdrop-blur-2xl border-b border-line px-6 py-8 shadow-2xl transition-all duration-400 ease-reveal z-40",
            isMobileMenuOpen
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-8 pointer-events-none"
          )}
        >
          <nav aria-label="Mobile Primary" className="flex flex-col gap-5 text-base font-semibold">
            {siteConfig.navigation.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={clsx(
                  "py-2 text-ink hover:text-primary transition-all duration-300",
                  isMobileMenuOpen
                    ? "opacity-100 translate-x-0"
                    : "opacity-0 -translate-x-3"
                )}
                style={{
                  transitionDelay: `${idx * 40}ms`,
                }}
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                closeMenu();
                openModal("header-mobile", rect);
              }}
              className="mt-4 w-full py-3.5 px-6 rounded-btn bg-white text-black font-semibold text-center hover:bg-primary hover:text-white transition-colors shadow-glow"
            >
              Let’s Talk
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
