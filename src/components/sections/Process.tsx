import React from "react";
import { processContent } from "@/content/process";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { ProcessTimeline } from "./ProcessTimeline";

export function Process() {
  return (
    <section
      id="proc"
      aria-labelledby="proc-heading"
      className="proc py-20 md:py-[120px] border-y border-line text-white relative overflow-hidden z-10"
    >
      {/* Section 5: Vibrant Ambient Purple Gradient */}
      <div
        className="absolute inset-0 pointer-events-none -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute rounded-full blur-[90px] opacity-70"
          style={{
            width: "780px",
            height: "660px",
            right: "5%",
            top: "45%",
            background:
              "radial-gradient(ellipse at center, rgba(116, 37, 224, 0.48) 0%, rgba(91, 29, 179, 0.22) 45%, transparent 70%)",
          }}
        />
      </div>
      <div className="max-w-[1180px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-16 items-start">
          {/* Sticky Left Narrative Column */}
          <div className="lg:sticky lg:top-[120px] self-start">
            <SplitHeading
              as="h2"
              text={processContent.headline}
              className="text-display-h2 text-white max-w-[12em]"
            />
            <p className="text-[#b9b1c7] text-lg sm:text-xl mt-5 sm:mt-6 max-w-[24em] leading-relaxed">
              {processContent.subtext}
            </p>
          </div>

          {/* Right Rail: Interactive Process Timeline */}
          <div>
            <ProcessTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}
