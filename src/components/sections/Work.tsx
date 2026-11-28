import React from "react";
import Link from "next/link";
import { workContent } from "@/content/work";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { WorkGrid } from "./WorkGrid";

export function Work() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="py-20 md:py-[120px] bg-[#050507] relative z-10"
    >
      <div className="max-w-[1180px] mx-auto px-6">
        <SplitHeading
          as="h2"
          text={workContent.headline}
          className="text-display-h2 text-ink max-w-[14em]"
        />
        <p className="text-muted text-[0.98rem] mt-3 leading-relaxed max-w-[42em]">
          {workContent.note}
        </p>

        <WorkGrid />

        {/* Internal Link to Case Studies & Concept Work */}
        <div className="mt-8">
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-white transition-colors"
          >
            <span>Explore concept transformation case studies →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
