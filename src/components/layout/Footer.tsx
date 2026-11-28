"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/content/site";
import { useModal } from "@/components/modal/ModalProvider";

export function Footer() {
  const { openModal } = useModal();

  return (
    <footer className="pt-5 pb-12 text-muted text-[0.95rem]">
      <div className="max-w-[1180px] mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between gap-8 flex-wrap border-t border-line pt-[34px]">
          {/* Brand Info */}
          <div>
            <Link
              href="/"
              className="group flex items-center gap-2 font-extrabold text-[1.45rem] tracking-[-0.04em] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <i
                className="w-[26px] h-[26px] rounded-[9px_9px_9px_3px] bg-primary block transition-transform duration-400 group-hover:-rotate-12 group-hover:scale-110 shadow-glow"
                aria-hidden="true"
              />
              <span>{siteConfig.name}</span>
            </Link>
            <p className="mt-2 text-muted">{siteConfig.tagline}</p>
          </div>

          {/* Navigation links & Contact Button */}
          <nav aria-label="Footer Primary" className="flex gap-[22px] flex-wrap items-center">
            {siteConfig.navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-primary transition-colors duration-200"
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={(e) => openModal("footer", e.currentTarget.getBoundingClientRect())}
              data-cursor="cta"
              className="font-semibold text-primary hover:text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              Let’s Talk →
            </button>
          </nav>

          {/* Social links */}
          <nav aria-label="Social profiles" className="flex gap-[22px] flex-wrap items-center">
            {siteConfig.socialLinks.map((item) => (
              <a
                key={item.platform}
                href={item.href}
                className="hover:text-primary transition-colors duration-200"
                rel="noopener noreferrer"
              >
                {item.platform}
              </a>
            ))}
          </nav>
        </div>

        {/* Demo Disclaimer notice */}
        <p className="mt-[26px] text-[0.85rem] text-muted/80">{siteConfig.disclaimer}</p>
      </div>
    </footer>
  );
}
