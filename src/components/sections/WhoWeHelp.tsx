import React from "react";
import { personasContent } from "@/content/personas";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { WhoWeHelpGrid } from "./WhoWeHelpGrid";

export function WhoWeHelp() {
  return (
    <section
      id="who"
      aria-labelledby="who-heading"
      className="who py-20 md:py-[120px] bg-[#050507] border-t border-line/30 relative z-10"
    >
      <div className="max-w-[1180px] mx-auto px-6">
        <SplitHeading
          as="h2"
          text={personasContent.headline}
          className="text-display-h2 text-ink max-w-[14em]"
        />
        <WhoWeHelpGrid />
      </div>
    </section>
  );
}
