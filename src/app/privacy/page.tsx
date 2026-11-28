import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | ProfGy",
  description:
    "ProfGy Privacy Policy. We value the privacy of lawyers, doctors, engineers, and executives. Organic growth only, zero data selling.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pt-32 pb-20 px-6 sm:px-8 max-w-4xl mx-auto">
      {/* Back Link */}
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-white transition-colors"
        >
          <span>← Back to ProfGy</span>
        </Link>
      </div>

      {/* Legal Template Warning Banner */}
      <div className="mb-10 p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs sm:text-sm leading-relaxed">
        <p className="font-bold flex items-center gap-2">
          <span>⚠️</span>
          <span>LEGAL NOTICE & TEMPLATE DISCLAIMER</span>
        </p>
        <p className="mt-1 text-amber-200/90">
          This document is a placeholder privacy policy template provided for demonstration and
          scaffolding purposes. It must be customized and reviewed by licensed legal counsel
          before production launch to ensure full compliance with regional privacy regulations
          (GDPR, CCPA, and local data protection statutes).
        </p>
      </div>

      {/* Main Document Content */}
      <article className="space-y-8 text-neutral-300 text-base leading-relaxed">
        <header className="border-b border-line pb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted mt-2">
            Last Updated: November 26, 2026 · Effective Date: Immediate
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white tracking-tight">1. Overview & Commitment</h2>
          <p>
            ProfGy (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) provides personal branding strategy,
            authority positioning, and content architecture for professionals including attorneys,
            physicians, engineers, and founders. We believe that executive privacy and discretion
            are fundamental tenets of professional reputation.
          </p>
          <p>
            We practice strict organic positioning: we do not operate advertising retargeting networks,
            we do not install invasive ad trackers, and we will never monetize, broker, or sell your
            personal or professional information to third parties.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white tracking-tight">2. Information We Collect</h2>
          <p>
            We collect only the minimal information necessary to evaluate mutual fit and initiate a
            confidential consultation:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-muted">
            <li>
              <strong className="text-white">Contact Information:</strong> Your name, email address,
              and phone / WhatsApp number submitted via our inquiry dialog.
            </li>
            <li>
              <strong className="text-white">Professional Footprint:</strong> Any website URL, LinkedIn
              profile, or publication link you choose to provide voluntarily.
            </li>
            <li>
              <strong className="text-white">Session Metadata:</strong> Submission timestamps, referral
              source, and basic technical attributes required for rate limiting and spam protection.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white tracking-tight">3. How Information Is Used</h2>
          <p>The information you provide is utilized exclusively for:</p>
          <ul className="list-disc pl-6 space-y-1.5 text-muted">
            <li>Reviewing your current professional presence and preparing initial strategic feedback.</li>
            <li>Scheduling discovery calls and communicating directly regarding requested services.</li>
            <li>Protecting our contact endpoints against automated spam and unauthorized intrusions.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white tracking-tight">4. Third-Party Disclosures</h2>
          <p>
            We do not share your private contact information with external marketing companies. Data is
            transmitted solely through encrypted channels to our internal notification pipelines
            (e.g., transactional notification providers such as Resend, secure internal webhooks, or
            encrypted messaging tools) strictly to notify our team of inbound consultation requests.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white tracking-tight">5. Data Retention & Deletion</h2>
          <p>
            Prospective client contact records are maintained only as long as necessary to conduct
            initial consultations or maintain an active professional relationship. You retain the right
            at any time to request complete erasure of your submitted contact details from our records.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white tracking-tight">6. Inquiries & Data Requests</h2>
          <p>
            To exercise data access or deletion rights, or to discuss our privacy practices, please
            contact our team directly at{" "}
            <a
              href="mailto:privacy@profgy.com"
              className="text-primary hover:underline font-semibold"
            >
              privacy@profgy.com
            </a>{" "}
            or message us via our designated WhatsApp business line.
          </p>
        </section>
      </article>
    </main>
  );
}
