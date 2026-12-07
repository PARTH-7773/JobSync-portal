import { ArrowRight, GitCompareArrows, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  const containerRef = useRef(null);
  const [cursor, setCursor] = useState({ x: 50, y: 30, active: false });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCursor({ x, y, active: true });
  };

  const handleMouseLeave = () => {
    setCursor((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen flex flex-col overflow-hidden bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-primary-tint selection:text-light-on-primary-tint"
    >
      {/* Base Grid + Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(at 50% 25%, rgba(15, 118, 110, 0.14) 0px, transparent 58%), linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 48px 48px, 48px 48px",
        }}
      />

      {/* Interactive Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out"
        style={{
          opacity: cursor.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${cursor.x}% ${cursor.y}%, rgba(128, 213, 203, 0.14), rgba(15, 118, 110, 0.05) 45%, transparent 75%)`,
        }}
      />

      {/* Subtle Floating Ambient Orb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-light-primary/10 dark:bg-dark-primary/10 blur-3xl animate-pulse"
        style={{ animationDuration: "6s" }}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-xl w-full flex flex-col items-center text-center gap-6">
          {/* Brand Logo */}
          <Link
            to="/"
            style={{ transitionDelay: "40ms" }}
            className={`group inline-flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-all duration-500 ease-out ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <span className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary inline-flex items-center justify-center shrink-0 transition-transform duration-300 ease-out group-hover:scale-105">
              <span
                className="material-symbols-outlined text-[18px] transition-transform duration-500 ease-out group-hover:rotate-180"
                aria-hidden="true"
              >
                 <GitCompareArrows className="w-4 h-4" strokeWidth={2.2} />
              </span>
            </span>
            <span className="font-headline font-bold text-title-lg text-light-on-surface dark:text-dark-on-surface tracking-tight text-xl">
              JobSync
            </span>
          </Link>

          {/* Error Pill */}
          <span
            style={{ transitionDelay: "120ms" }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-primary-tint dark:bg-dark-primary-tint text-light-on-primary-tint dark:text-dark-on-primary-tint font-label text-label-md tabular-nums shadow-sm transition-all duration-500 ease-out ${
              mounted
                ? "opacity-100 translate-y-0 scale-100"
                : "opacity-0 translate-y-4 scale-95"
            }`}
          >
            <span
              className="material-symbols-outlined text-[16px] animate-bounce"
              style={{ animationDuration: "2.4s" }}
              aria-hidden="true"
            >
              error_outline
            </span>
            <span>Error 404</span>
          </span>

          {/* Headline */}
          <h1
            style={{ transitionDelay: "200ms" }}
            className={`font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance transition-all duration-500 ease-out ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Page not found
          </h1>

          {/* Subtitle */}
          <p
            style={{ transitionDelay: "280ms" }}
            className={`font-body text-body-lg text-light-on-surface-muted dark:text-dark-on-surface-muted text-pretty transition-all duration-500 ease-out ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            This job listing or page may have expired, been filled, or moved to
            a new URL.
          </p>

          {/* Action Buttons */}
          <div
            style={{ transitionDelay: "360ms" }}
            className={`flex flex-wrap items-center justify-center gap-3.5 pt-2 transition-all duration-500 ease-out ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <Link
              to="/browse-job"
              className="group relative overflow-hidden inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover hover:-translate-y-0.5 active:translate-y-0 hover:shadow-lg hover:shadow-light-primary/20 dark:hover:shadow-dark-primary/20 transition-all duration-200 ease-out"
            >
              {/* Subtle Sheen Sweep on Hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              <span
                className="material-symbols-outlined text-[18px] transition-transform duration-200 ease-out group-hover:scale-110 group-hover:-rotate-6"
                aria-hidden="true"
              >
                <Search/>
              </span>
              <span>Browse Open Jobs</span>
            </Link>

            <Link
              to="/"
              className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-surface-card dark:bg-dark-surface-card text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border hover:border-light-primary dark:hover:border-dark-primary hover:-translate-y-0.5 active:translate-y-0 hover:shadow-md transition-all duration-200 ease-out"
            >
              <span>Back to Home</span>
              <span
                className="material-symbols-outlined text-[16px] opacity-70 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100"
                aria-hidden="true"
              >
                <ArrowRight/>
              </span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}