import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "About Our Mission & Organic Philosophy",
  description:
    "Learn why ProfGy builds organic personal brands for professionals without ad buying, artificial hype, or vanity metrics. Genuine authority built on real expertise.",
  path: "/about",
});

export default function AboutPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "About", url: "/about" },
  ];

  return (
    <main className="min-h-screen pt-32 pb-24 px-6 sm:px-8 max-w-4xl mx-auto">
      <JsonLd data={getBreadcrumbSchema(breadcrumbs)} />

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumbs" className="mb-8">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li>
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-white font-medium">About</li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-12">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          About ProfGy
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-2 mb-4">
          Built for professionals who let their work speak first.
        </h1>
        <p className="text-muted text-base sm:text-lg max-w-2xl leading-relaxed">
          Great professionals rarely have the time to market themselves. We translate decades of
          specialized knowledge into authority personal brands that command respect.
        </p>
      </header>

      {/* Narrative Sections */}
      <div className="space-y-12 text-neutral-300 text-base leading-relaxed">
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            The Problem: The Loudest Voices Win (Until Now)
          </h2>
          <p>
            In every field—from commercial litigation and neurosurgery to software engineering and
            management consulting—the most visible practitioners are rarely the most qualified.
            They are simply the ones who know how to package their ideas for public algorithms.
          </p>
          <p>
            ProfGy was founded to rebalance that dynamic. We partner with serious professionals who
            have earned genuine authority through decades of clinical, legal, or technical practice,
            giving them a voice that reflects the true caliber of their accomplishments.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Our Core Rule: Organic Growth Only
          </h2>
          <p>
            We run zero paid ads and buy zero media placements. Paid promotion creates a fleeting
            veneer of visibility; organic recognition creates enduring professional equity.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="glass p-5 rounded-xl border border-white/10">
              <h3 className="font-bold text-white text-sm mb-1">Zero Vanity Metrics</h3>
              <p className="text-xs text-muted">
                We measure success by speaking invitations, institutional trust, and high-value client
                inbound, never viral meme impressions.
              </p>
            </div>
            <div className="glass p-5 rounded-xl border border-white/10">
              <h3 className="font-bold text-white text-sm mb-1">Time-Respecting Process</h3>
              <p className="text-xs text-muted">
                Our collaborative framework requires just 60 to 90 minutes weekly from you. We
                handle the scripting, formatting, and editorial release.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Who We Partner With
          </h2>
          <p>
            We work selectively with legal counsel, specialized surgeons and physicians, engineering
            fellows, venture-backed founders, and strategic management consultants.
          </p>
        </section>

        {/* Closing Contact Card */}
        <section className="glass-card p-8 rounded-card text-center border border-primary/30 mt-8">
          <h2 className="text-2xl font-bold text-white">Let’s discuss your positioning.</h2>
          <p className="text-muted text-sm mt-2 mb-6">
            Schedule a direct 20-minute brand audit with our strategy team.
          </p>
          <Link
            href="/#top"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-btn bg-white text-black font-semibold text-sm hover:bg-primary hover:text-white transition-colors shadow-glow"
          >
            Start Your Brand Audit →
          </Link>
        </section>
      </div>
    </main>
  );
}
