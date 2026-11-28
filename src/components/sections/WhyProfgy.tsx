import React from "react";
import { whyContent } from "@/content/why";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { WhyProfgyRows } from "./WhyProfgyRows";

export function WhyProfgy() {
  return (
    <section
      id="why"
      aria-labelledby="why-heading"
      className="why py-20 md:py-[120px] relative overflow-hidden border-t border-line/30 z-10"
    >
      {/* Section 7: Vibrant Ambient Purple Gradient */}
      <div
        className="absolute inset-0 pointer-events-none -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute rounded-full blur-[90px] opacity-75"
          style={{
            width: "820px",
            height: "660px",
            left: "25%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at center, rgba(116, 37, 224, 0.45) 0%, rgba(91, 29, 179, 0.20) 45%, transparent 70%)",
          }}
        />
      </div>
      <div className="max-w-[1180px] mx-auto px-6">
        <SplitHeading
          as="h2"
          text={whyContent.headline}
          className="text-display-h2 text-ink max-w-[14em]"
        />
        <WhyProfgyRows />
      </div>
    </section>
  );
}
