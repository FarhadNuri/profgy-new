import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <title>404 – Page Not Found | ProfGy</title>
      <div className="glass p-8 sm:p-12 rounded-card max-w-lg w-full space-y-6 border border-white/10 shadow-2xl">
        <span className="text-5xl font-extrabold text-primary block shadow-glow">404</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Page Not Found
        </h1>
        <p className="text-muted text-sm leading-relaxed max-w-md mx-auto">
          The page you requested may have been relocated, or the link may be outdated. Explore
          our primary brand resources below:
        </p>

        {/* Navigation recovery links */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-btn bg-white text-black font-semibold text-xs hover:bg-primary hover:text-white transition-colors"
          >
            Homepage
          </Link>
          <Link
            href="/services"
            className="px-5 py-2.5 rounded-btn bg-white/10 text-white font-semibold text-xs hover:bg-white/20 transition-colors"
          >
            Services
          </Link>
          <Link
            href="/case-studies"
            className="px-5 py-2.5 rounded-btn bg-white/10 text-white font-semibold text-xs hover:bg-white/20 transition-colors"
          >
            Case Studies
          </Link>
          <Link
            href="/about"
            className="px-5 py-2.5 rounded-btn bg-white/10 text-white font-semibold text-xs hover:bg-white/20 transition-colors"
          >
            About Us
          </Link>
        </div>
      </div>
    </main>
  );
}
