import { Hero } from "@/components/sections/Hero";
import { WhoWeHelp } from "@/components/sections/WhoWeHelp";
import { Services } from "@/components/sections/Services";
import { MarqueeStrip } from "@/components/sections/MarqueeStrip";
import { Process } from "@/components/sections/Process";
import { Work } from "@/components/sections/Work";
import { WhyProfgy } from "@/components/sections/WhyProfgy";
import { FinalCta } from "@/components/sections/FinalCta";
import { JsonLd } from "@/components/seo/JsonLd";
import { getServicesSchema, getFaqSchema } from "@/lib/seo";

export default function Home() {
  return (
    <div id="top" className="flex flex-col w-full">
      {/* On-Page JSON-LD Schemas */}
      <JsonLd data={getServicesSchema()} />
      <JsonLd data={getFaqSchema()} />

      {/* 1. Hero Section (Immediate LCP, single H1) */}
      <Hero />

      {/* 2. Who We Help (5 Professional SVG characters) */}
      <WhoWeHelp />

      {/* 3. What We Do (6 Core Service Cards) */}
      <Services />

      {/* 4. Velocity-reactive Marquee Strip */}
      <MarqueeStrip />

      {/* 5. Process (7-Step ScrollTrigger Timeline) */}
      <Process />

      {/* 6. Work (3 Concept Showcase Projects) */}
      <Work />

      {/* 7. Why ProfGy (5 Authority-Building Rows) */}
      <WhyProfgy />

      {/* 8. Final Conversion Panel (Monolithic CTA with Second Mascot) */}
      <FinalCta />
    </div>
  );
}
