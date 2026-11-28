import React from "react";
import Link from "next/link";
import { servicesContent } from "@/content/services";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ServicesGrid } from "./ServicesGrid";

export function Services() {
  return (
    <section
      id="what"
      aria-labelledby="what-heading"
      className="py-20 md:py-[120px] relative overflow-hidden z-10"
    >
      {/* Section 3: Vibrant Ambient Purple Gradient */}
      <div
        className="absolute inset-0 pointer-events-none -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute rounded-full blur-[90px] opacity-75"
          style={{
            width: "820px",
            height: "660px",
            left: "50%",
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
          text={servicesContent.headline}
          className="text-display-h2 text-ink max-w-[14em]"
        />
        <ServicesGrid />

        {/* Organic growth note from reference */}
        <Reveal delay={2} className="mt-9">
          <p className="text-muted text-[0.98rem] leading-relaxed max-w-[40em]">
            {servicesContent.note}
          </p>
        </Reveal>

        {/* Internal Link to dedicated Services breakdown */}
        <div className="mt-6">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-white transition-colors"
          >
            <span>Explore complete services & deliverables breakdown →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
