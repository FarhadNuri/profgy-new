import React from "react";
import { FinalCtaPanel } from "./FinalCtaPanel";

export function FinalCta() {
  return (
    <section
      id="contact"
      aria-labelledby="final-cta-heading"
      className="fin py-16 sm:py-20 md:py-[100px] relative"
    >
      {/* Top glowing violet divider line */}
      <div
        className="absolute left-1/2 top-0 w-[min(640px,80%)] h-[1px] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#b48cf0] to-transparent shadow-[0_0_44px_8px_rgba(116,37,224,0.6)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-[1180px] mx-auto px-6">
        <FinalCtaPanel />
      </div>
    </section>
  );
}
