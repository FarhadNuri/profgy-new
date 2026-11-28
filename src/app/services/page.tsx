import type { Metadata } from "next";
import Link from "next/link";
import { servicesContent } from "@/content/services";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Personal Branding Services & Deliverables",
  description:
    "Explore ProfGy's 6-part organic personal branding framework: Strategy, Content, Visual Identity, Ghostwriting, Packaging, and Authority Distribution.",
  path: "/services",
});

export default function ServicesPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
  ];

  return (
    <main className="min-h-screen pt-32 pb-24 px-6 sm:px-8 max-w-5xl mx-auto">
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
          <li className="text-white font-medium">Services</li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-14">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          Strategic Deliverables
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-2 mb-4">
          Everything your personal brand needs to grow organically.
        </h1>
        <p className="text-muted text-base sm:text-lg max-w-2xl leading-relaxed">
          We engineer recognizable personal brands for attorneys, physicians, founders, and
          executives without paid media, ad buying, or vanity engagement.
        </p>
      </header>

      {/* Service Items Grid */}
      <section aria-labelledby="services-list" className="space-y-8 mb-16">
        <h2 id="services-list" className="sr-only">
          Detailed Service Breakdown
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {servicesContent.services.map((service, index) => (
            <article
              key={service.title}
              className="glass p-7 sm:p-8 rounded-card border border-white/10 hover:border-primary/40 transition-colors duration-300 flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-bold text-muted/70 tracking-widest uppercase">
                  Phase 0{index + 1}
                </span>
                <h3 className="text-xl font-bold text-white mt-2 mb-3 tracking-tight">
                  {service.title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-muted">
                <span>Deliverable: Full Execution</span>
                <span className="text-primary font-semibold">Included in Core Cohort</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA Card */}
      <div className="glass-card p-8 sm:p-10 rounded-card text-center border border-primary/30">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          Ready to position your expertise?
        </h2>
        <p className="text-muted text-sm sm:text-base max-w-xl mx-auto mt-2 mb-6">
          Join an exclusive cohort of professionals turning lifetime knowledge into recognizable
          market authority.
        </p>
        <Link
          href="/#top"
          className="inline-flex items-center justify-center px-7 py-3.5 rounded-btn bg-white text-black font-semibold text-sm hover:bg-primary hover:text-white transition-colors shadow-glow"
        >
          Request Discovery Call →
        </Link>
      </div>
    </main>
  );
}
