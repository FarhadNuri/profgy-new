"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { leadSchema, type LeadFormData } from "@/lib/leadSchema";
import { markLeadSubmitted } from "@/lib/modalTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type FocusedFieldName = "none" | "name" | "email" | "phone" | "social";

interface LeadFormProps {
  onSuccess?: () => void;
  source?: string;
  onFieldFocus?: (fieldName: FocusedFieldName) => void;
  onErrorState?: (hasError: boolean) => void;
  onSuccessState?: (isSubmitted: boolean) => void;
}

export function LeadForm({
  onSuccess,
  source = "modal",
  onFieldFocus,
  onErrorState,
  onSuccessState,
}: LeadFormProps) {
  const prefersReduced = useReducedMotion();
  const formMountTime = useRef(Date.now());

  const rawWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+1234567890";
  const whatsappDigits = rawWhatsapp.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    "Hi ProfGy, I would like to discuss my personal brand."
  )}`;

  const [formData, setFormData] = useState<LeadFormData>({
    name: "",
    email: "",
    phone: "",
    social: "",
    honeypot: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof LeadFormData, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [apiError, setApiError] = useState("");

  const handleChange = (field: keyof LeadFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev, [field]: undefined };
        const stillHasError = Object.values(next).some(Boolean);
        onErrorState?.(stillHasError);
        return next;
      });
    }
  };

  useEffect(() => {
    const hasAnyError = Boolean(apiError) || Object.values(errors).some(Boolean);
    onErrorState?.(hasAnyError);
  }, [apiError, errors, onErrorState]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;

    // Honeypot bot trap
    if (formData.honeypot && formData.honeypot.length > 0) {
      // Silently pretend success to bots
      setStatus("success");
      onSuccessState?.(true);
      return;
    }

    const fillTimeMs = Date.now() - formMountTime.current;

    // Context attributes
    let utm: Record<string, string> | undefined;
    let pagePath = "/";
    let referrer = "";

    if (typeof window !== "undefined") {
      pagePath = window.location.pathname;
      referrer = document.referrer;
      const searchParams = new URLSearchParams(window.location.search);
      const extractedUtm: Record<string, string> = {};
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((k) => {
        const v = searchParams.get(k);
        if (v) extractedUtm[k] = v;
      });
      if (Object.keys(extractedUtm).length > 0) {
        utm = extractedUtm;
      }
    }

    const validationResult = leadSchema.safeParse({
      ...formData,
      source,
      fillTimeMs,
      pagePath,
      referrer,
      utm,
    });

    if (!validationResult.success) {
      const fieldErrors: Partial<Record<keyof LeadFormData, string>> = {};
      for (const issue of validationResult.error.issues) {
        const path = issue.path[0] as keyof LeadFormData;
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      setErrors(fieldErrors);
      onErrorState?.(true);

      // Focus first error field
      const firstErrorField = Object.keys(fieldErrors)[0];
      if (firstErrorField) {
        const el = document.getElementById(`lead-${firstErrorField}`);
        el?.focus();
        onFieldFocus?.(firstErrorField as FocusedFieldName);
      }
      return;
    }

    setStatus("submitting");
    setApiError("");
    onErrorState?.(false);

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...validationResult.data,
          source,
          fillTimeMs,
          pagePath,
          referrer,
          utm,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok !== false) {
        setStatus("success");
        onSuccessState?.(true);
        markLeadSubmitted();
        setTimeout(() => {
          onSuccess?.();
        }, 3200);
      } else {
        setStatus("error");
        const msg = data.error || "Unable to send request right now. Please try again or reach out on WhatsApp.";
        setApiError(msg);
        onErrorState?.(true);
      }
    } catch {
      setStatus("error");
      setApiError("Network connection interrupted. Please try again or message us directly on WhatsApp.");
      onErrorState?.(true);
    }
  };

  if (status === "success") {
    return (
      <div className="text-center py-6 px-2 space-y-6 animate-fade-in" role="status" aria-live="polite">
        {/* Animated Checkmark + Prof Thumbs Up */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-[#7425E0]/40 to-[#a874ff]/30 flex items-center justify-center border border-primary/40 shadow-glow mb-4">
            <svg
              className="w-10 h-10 text-white"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="24" cy="24" r="20" className="opacity-20 stroke-primary" />
              <path
                d="M14 24l7 7 13-13"
                className={prefersReduced ? "" : "animate-draw-check"}
                style={{
                  strokeDasharray: 40,
                  strokeDashoffset: prefersReduced ? 0 : 0,
                }}
              />
            </svg>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-xs font-semibold text-purple-200 mb-2">
            <span>👍 Prof gives a thumbs-up</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Thanks! We’ll get back to you soon.
          </h3>
          <p className="text-muted text-sm max-w-sm mt-2 leading-relaxed">
            Your details have been registered with the ProfGy team. We will review your profile and reach out within 24 hours.
          </p>
        </div>

        {/* WhatsApp direct fallback */}
        <div className="pt-2 border-t border-white/10 flex flex-col items-center gap-2">
          <span className="text-xs text-muted/70">Need an immediate response?</span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#25D366] hover:underline"
          >
            <span>Chat with us on WhatsApp →</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 text-left">
      {/* Hidden honeypot field for bot trapping */}
      <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
        <label htmlFor="company_lead_hp">Leave empty</label>
        <input
          id="company_lead_hp"
          type="text"
          name="honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={formData.honeypot}
          onChange={(e) => handleChange("honeypot", e.target.value)}
        />
      </div>

      {apiError && (
        <div
          role="alert"
          className="p-3.5 text-xs rounded-xl bg-red-500/15 border border-red-500/30 text-red-200 leading-relaxed space-y-1.5"
        >
          <p>{apiError}</p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25D366] hover:underline"
          >
            <span>Message directly on WhatsApp →</span>
          </a>
        </div>
      )}

      {/* Field 1: Name (Stagger 1: 0.30s) */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={prefersReduced ? false : { opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.30, ease: "easeOut" }}
        className="space-y-1"
      >
        <label htmlFor="lead-name" className="sr-only">
          Your Name
        </label>
        <div className="relative">
          <input
            id="lead-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            inputMode="text"
            placeholder="Your Name"
            value={formData.name}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "lead-name-error" : undefined}
            onFocus={() => onFieldFocus?.("name")}
            onBlur={() => onFieldFocus?.("none")}
            onChange={(e) => handleChange("name", e.target.value)}
            className={`w-full h-14 px-5 rounded-2xl bg-white text-neutral-900 placeholder:text-neutral-400 font-medium text-[16px] outline-none transition-all duration-200 border ${
              errors.name
                ? "border-red-400 focus:ring-4 focus:ring-red-400/20"
                : "border-transparent focus:border-primary focus:ring-4 focus:ring-primary/25"
            }`}
          />
        </div>
        {errors.name && (
          <p id="lead-name-error" className="text-xs text-red-300 font-medium px-2 pt-0.5">
            {errors.name}
          </p>
        )}
      </motion.div>

      {/* Field 2: Email (Stagger 2: 0.36s) */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={prefersReduced ? false : { opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.36, ease: "easeOut" }}
        className="space-y-1"
      >
        <label htmlFor="lead-email" className="sr-only">
          Email Address
        </label>
        <div className="relative">
          <input
            id="lead-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="Email Address"
            value={formData.email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "lead-email-error" : undefined}
            onFocus={() => onFieldFocus?.("email")}
            onBlur={() => onFieldFocus?.("none")}
            onChange={(e) => handleChange("email", e.target.value)}
            className={`w-full h-14 px-5 rounded-2xl bg-white text-neutral-900 placeholder:text-neutral-400 font-medium text-[16px] outline-none transition-all duration-200 border ${
              errors.email
                ? "border-red-400 focus:ring-4 focus:ring-red-400/20"
                : "border-transparent focus:border-primary focus:ring-4 focus:ring-primary/25"
            }`}
          />
        </div>
        {errors.email && (
          <p id="lead-email-error" className="text-xs text-red-300 font-medium px-2 pt-0.5">
            {errors.email}
          </p>
        )}
      </motion.div>

      {/* Field 3: Phone / WhatsApp (Stagger 3: 0.42s) */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={prefersReduced ? false : { opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.42, ease: "easeOut" }}
        className="space-y-1"
      >
        <label htmlFor="lead-phone" className="sr-only">
          Phone / WhatsApp Number
        </label>
        <div className="relative">
          <input
            id="lead-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            placeholder="Phone / WhatsApp Number"
            value={formData.phone}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "lead-phone-error" : undefined}
            onFocus={() => onFieldFocus?.("phone")}
            onBlur={() => onFieldFocus?.("none")}
            onChange={(e) => handleChange("phone", e.target.value)}
            className={`w-full h-14 px-5 rounded-2xl bg-white text-neutral-900 placeholder:text-neutral-400 font-medium text-[16px] outline-none transition-all duration-200 border ${
              errors.phone
                ? "border-red-400 focus:ring-4 focus:ring-red-400/20"
                : "border-transparent focus:border-primary focus:ring-4 focus:ring-primary/25"
            }`}
          />
        </div>
        {errors.phone && (
          <p id="lead-phone-error" className="text-xs text-red-300 font-medium px-2 pt-0.5">
            {errors.phone}
          </p>
        )}
      </motion.div>

      {/* Field 4: Website / Social Link (Stagger 4: 0.48s) */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={prefersReduced ? false : { opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.48, ease: "easeOut" }}
        className="space-y-1"
      >
        <label htmlFor="lead-social" className="sr-only">
          Website / Social Link (Optional)
        </label>
        <div className="relative">
          <input
            id="lead-social"
            name="social"
            type="url"
            autoComplete="url"
            inputMode="url"
            placeholder="Website / Social Link (Optional)"
            value={formData.social}
            aria-invalid={!!errors.social}
            aria-describedby={errors.social ? "lead-social-error" : undefined}
            onFocus={() => onFieldFocus?.("social")}
            onBlur={() => onFieldFocus?.("none")}
            onChange={(e) => handleChange("social", e.target.value)}
            className={`w-full h-14 px-5 rounded-2xl bg-white text-neutral-900 placeholder:text-neutral-400 font-medium text-[16px] outline-none transition-all duration-200 border ${
              errors.social
                ? "border-red-400 focus:ring-4 focus:ring-red-400/20"
                : "border-transparent focus:border-primary focus:ring-4 focus:ring-primary/25"
            }`}
          />
        </div>
        {errors.social && (
          <p id="lead-social-error" className="text-xs text-red-300 font-medium px-2 pt-0.5">
            {errors.social}
          </p>
        )}
      </motion.div>

      {/* Full-width Gradient Submit Button (Stagger 5: 0.54s) */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={prefersReduced ? false : { opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.54, ease: "easeOut" }}
        className="pt-2"
      >
        <button
          type="submit"
          disabled={status === "submitting"}
          data-cursor="cta"
          className="group relative w-full h-14 rounded-2xl bg-gradient-to-r from-[#a874ff] via-[#8539f0] to-[#7425E0] text-white font-semibold text-[1.05rem] tracking-tight shadow-[0_10px_35px_rgba(116,37,224,0.45)] hover:shadow-[0_12px_45px_rgba(116,37,224,0.65)] active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 overflow-hidden"
        >
          {status === "submitting" ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <span>Submitting...</span>
            </span>
          ) : (
            <>
              <span>Request a Call</span>
              <span className="transition-transform duration-200 ease-out group-hover:translate-x-1 font-bold">
                →
              </span>
            </>
          )}
        </button>
      </motion.div>

      {/* Security Reassurance / Privacy Line (Fades last: 0.64s) */}
      <motion.p
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={prefersReduced ? false : { opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.64, ease: "easeOut" }}
        className="text-center text-xs text-muted/80 pt-1 flex items-center justify-center gap-1.5"
      >
        <span aria-hidden="true">🔒</span>
        <span>Your information is secure and will never be shared.</span>
      </motion.p>

      {/* Privacy Policy Link */}
      <motion.p
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={prefersReduced ? false : { opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.7, ease: "easeOut" }}
        className="text-center text-[11px] text-muted/60"
      >
        By submitting, you agree to our{" "}
        <Link
          href="/privacy"
          className="underline hover:text-white transition-colors"
          target="_blank"
        >
          Privacy Policy
        </Link>
        .
      </motion.p>
    </form>
  );
}
