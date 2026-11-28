import type { Metadata } from "next";
import Link from "next/link";
import { workContent } from "@/content/work";
import { buildPageMetadata, getBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Case Studies & Concept Transformations",
  description:
    "Explore concept frameworks and brand positioning architectures created for specialists across cardiology, commercial litigation, and distributed systems engineering.",
  path: "/case-studies",
});

export default function CaseStudiesPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Case Studies", url: "/case-studies" },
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
          <li className="text-white font-medium">Case Studies</li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-xs font-semibold text-purple-300 mb-3">
          <span>PORTFOLIO FRAMEWORKS</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
          Ideas transformed into authority personal brands.
        </h1>
        <p className="text-muted text-base sm:text-lg max-w-2xl leading-relaxed">
          Detailed concept showcases and editorial execution frameworks. Every transformation
          illustrates how we take deep, nuanced professional knowledge and turn it into
          algorithm-first thought leadership.
        </p>

        {/* Concept Work Mandatory Disclosure */}
        <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-muted leading-relaxed">
          <strong className="text-white">Concept Work Transparency Note:</strong> These case
          studies represent architectural prototypes and creative concepts developed by ProfGy. Client
          identities and metrics are illustrative frameworks to demonstrate narrative strategy,
          visual design, and distribution methodology.
        </div>
      </header>

      {/* Case Study Cards */}
      <section aria-labelledby="showcase-heading" className="space-y-12">
        <h2 id="showcase-heading" className="sr-only">
          Showcase Projects
        </h2>

        {workContent.projects.map((project, index) => (
          <article
            key={project.id}
            className="glass p-8 sm:p-10 rounded-card border border-white/10 hover:border-primary/40 transition-all duration-300"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-6">
              <div>
                <span className="text-xs font-bold text-primary tracking-wider uppercase">
                  Concept Study 0{index + 1} · {project.type}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
                  {project.overlay.title}
                </h3>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-xs text-muted font-medium w-fit">
                {project.tag}
              </span>
            </div>

            <div className="space-y-4 text-muted text-sm sm:text-base leading-relaxed">
              <p>
                <strong className="text-white font-semibold">The Strategic Challenge:</strong>{" "}
                Converting technical jargon and academic depth into compelling, audience-appropriate
                insights that appeal to institutional decision-makers without compromising rigor.
              </p>
              <p>
                <strong className="text-white font-semibold">The Organic Solution:</strong>{" "}
                {project.overlay.description}
              </p>
              <div className="pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white block mb-2">
                  Key Deliverables:
                </span>
                <ul className="list-disc pl-5 space-y-1 text-xs text-muted">
                  {project.overlay.deliverables.map((item, dIdx) => (
                    <li key={dIdx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs text-muted">
                <span>Format: {project.mockup.title || project.type}</span>
                <span>·</span>
                <span>Strategy: Organic Thought Leadership</span>
              </div>
              <Link
                href="/#top"
                className="text-xs font-semibold text-primary hover:text-white transition-colors"
              >
                Discuss a similar strategy for your field →
              </Link>
            </div>
          </article>
        ))}
      </section>

      {/* Bottom CTA Card */}
      <div className="glass-card p-8 sm:p-10 rounded-card text-center border border-primary/30 mt-16">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          See your own expertise packaged this way.
        </h2>
        <p className="text-muted text-sm sm:text-base max-w-xl mx-auto mt-2 mb-6">
          Request a call with our editorial directors to review your publication roadmap.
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
