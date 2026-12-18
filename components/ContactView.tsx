"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Mail, Phone } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useTheme } from "@/context/ThemeContext";
import { usePageLoad } from "@/context/PageLoadContext";

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ContactChannel {
  id: string;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  renderIcon: () => React.ReactNode;
}

const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: "phone",
    label: "Call",
    value: "+91 9570009637",
    href: "tel:+919570009637",
    renderIcon: () => <Phone className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    value: "+91 6204451157",
    href: "https://wa.me/916204451157",
    external: true,
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    id: "email",
    label: "Email",
    value: "businessmaya559@gmail.com",
    href: "mailto:businessmaya559@gmail.com",
    renderIcon: () => <Mail className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  {
    id: "instagram",
    label: "Instagram",
    value: "@mayabusiness45",
    href: "https://www.instagram.com/mayabusiness45?avpt=MTJqeDFsNDZvOW1i",
    external: true,
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
];

export default function ContactView() {
  const { theme } = useTheme();
  const { setPageReady } = usePageLoad();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setPageReady(true);
  }, [setPageReady]);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const labelClass = `block text-[13px] font-medium mb-1.5 tracking-[-0.005em] ${
    isDark ? "text-neutral-200" : "text-[#111827]"
  }`;

  const inputClass = `w-full h-11 px-3.5 rounded-[12px] text-[16px] sm:text-[13.5px] transition-colors duration-200 outline-none focus-visible:ring-2 ${
    isDark
      ? "bg-white/[0.06] text-white placeholder:text-[#717682] hover:bg-white/[0.08] focus:bg-white/[0.09] focus-visible:ring-white/35"
      : "bg-[#f1f2f4] text-[#0B0F17] placeholder:text-slate-400 hover:bg-[#ebedf0] focus:bg-[#e8eaee] focus-visible:ring-slate-400"
  }`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!firstName.trim()) {
      setErrorMessage("Please enter your first name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Please enter a valid work email address.");
      return;
    }

    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setFirstName("");
    setLastName("");
    setEmail("");
    setCompany("");
    setJobTitle("");
    setNotes("");
    setErrorMessage(null);
  };

  return (
    <div
      className={`min-h-dvh flex flex-col justify-between font-sans transition-colors duration-300 ${
        isDark ? "bg-[#060709] text-white" : "bg-[#f8f9fa] text-[#0B0F17]"
      }`}
    >
      {/* Subtle Top Ambient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[340px] z-0"
        style={{
          background: isDark
            ? "radial-gradient(ellipse 60% 55% at 50% -10%, rgba(148, 197, 255, 0.075), rgba(148, 163, 184, 0.025) 50%, transparent 80%)"
            : "radial-gradient(ellipse 60% 55% at 50% -10%, rgba(15, 23, 42, 0.035), rgba(100, 116, 139, 0.015) 50%, transparent 80%)",
        }}
      />

      {/* Landing Page Navbar */}
      <Navbar />

      {/* Main Content: Editorial Direct Channels + Minimal Form Card */}
      <main className="relative z-10 flex-1 flex items-center pt-16 sm:pt-20">
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-10 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Intro + Direct Channels */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: EASE_EXPO }}
              className="lg:col-span-5"
            >
              <p
                className={`text-[11px] font-medium uppercase tracking-[0.22em] mb-3 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                GET IN TOUCH
              </p>

              <h1 className="text-[clamp(2rem,3.4vw,3.15rem)] font-light tracking-[-0.03em] leading-[1.06] text-balance">
                <span className="block">Talk to our</span>
                <span className={isDark ? "block text-[#7c869a]" : "block text-slate-500"}>
                  MΛYΛ team.
                </span>
              </h1>

              <p
                className={`mt-3.5 text-[14.5px] leading-[1.6] max-w-md ${
                  isDark ? "text-[#9ca3af]" : "text-[#475569]"
                }`}
              >
                Send us your details and we&apos;ll follow up promptly — or reach out
                directly using any line below.
              </p>

              <div
                className={`mt-6 rounded-[18px] border divide-y overflow-hidden ${
                  isDark
                    ? "bg-[#0a0d13]/75 border-white/[0.08] divide-white/[0.07]"
                    : "bg-white border-slate-200/85 divide-slate-200/75 shadow-[0_6px_24px_rgba(15,23,42,0.04)]"
                }`}
                aria-label="Direct contact channels"
              >
                {CONTACT_CHANNELS.map((channel) => (
                  <a
                    key={channel.id}
                    href={channel.href}
                    target={channel.external ? "_blank" : undefined}
                    rel={channel.external ? "noopener noreferrer" : undefined}
                    className={`group flex items-center justify-between gap-3 px-4 py-3 text-[13px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset ${
                      isDark
                        ? "hover:bg-white/[0.04] focus-visible:ring-white/40"
                        : "hover:bg-slate-50 focus-visible:ring-slate-400"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-2.5 shrink-0 ${
                        isDark ? "text-[#8e95a5]" : "text-slate-500"
                      }`}
                    >
                      {channel.renderIcon()}
                      <span>{channel.label}</span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 min-w-0 font-medium tabular-nums">
                      <span className="truncate">{channel.value}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-3.5 h-3.5 shrink-0 opacity-45 group-hover:opacity-100 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Right Column: Minimal Contact Form Card */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.7,
                delay: shouldReduceMotion ? 0 : 0.06,
                ease: EASE_EXPO,
              }}
              className="lg:col-span-7"
            >
              <div
                className={`rounded-[26px] p-6 sm:p-8 border transition-colors duration-300 ${
                  isDark
                    ? "bg-[#0b0e14]/95 border-white/[0.08] shadow-[0_24px_65px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "bg-white border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.06)]"
                }`}
              >
                {submitted ? (
                  <div role="status" className="py-10 sm:py-14 text-center max-w-sm mx-auto">
                    <div
                      className={`w-11 h-11 rounded-full mx-auto flex items-center justify-center border ${
                        isDark
                          ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-300"
                          : "bg-emerald-50 border-emerald-200 text-emerald-600"
                      }`}
                    >
                      <Check className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 text-[20px] font-medium tracking-[-0.02em]">
                      Message received
                    </h2>
                    <p
                      className={`mt-2 text-[13.5px] leading-relaxed ${
                        isDark ? "text-[#9ca3af]" : "text-slate-600"
                      }`}
                    >
                      Thanks, {firstName.trim()}. We&apos;ll reach out to{" "}
                      <span className={isDark ? "text-white" : "text-[#0B0F17]"}>
                        {email.trim()}
                      </span>{" "}
                      shortly.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className={`mt-6 inline-flex items-center justify-center px-5 py-2.5 rounded-[12px] text-[13px] font-medium transition-colors cursor-pointer ${
                        isDark
                          ? "bg-white text-[#060709] hover:bg-neutral-100"
                          : "bg-[#000000] text-white hover:bg-neutral-800"
                      }`}
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {errorMessage && (
                      <div
                        role="alert"
                        className={`px-3.5 py-2.5 rounded-[12px] text-[12.5px] border ${
                          isDark
                            ? "bg-rose-500/10 border-rose-400/25 text-rose-200"
                            : "bg-rose-50 border-rose-200 text-rose-700"
                        }`}
                      >
                        {errorMessage}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-first-name" className={labelClass}>
                          First name
                        </label>
                        <input
                          id="contact-first-name"
                          name="given-name"
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          autoComplete="given-name"
                          enterKeyHint="next"
                          required
                          aria-invalid={Boolean(errorMessage && !firstName.trim())}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-last-name" className={labelClass}>
                          Last name
                        </label>
                        <input
                          id="contact-last-name"
                          name="family-name"
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          autoComplete="family-name"
                          enterKeyHint="next"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-email" className={labelClass}>
                        Work email address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        required
                        aria-invalid={Boolean(errorMessage && !email.trim())}
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-company" className={labelClass}>
                          Company name
                        </label>
                        <input
                          id="contact-company"
                          name="organization"
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          autoComplete="organization"
                          enterKeyHint="next"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-job-title" className={labelClass}>
                          Job title
                        </label>
                        <input
                          id="contact-job-title"
                          name="organization-title"
                          type="text"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          autoComplete="organization-title"
                          enterKeyHint="next"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-notes" className={labelClass}>
                        Anything else?
                      </label>
                      <textarea
                        id="contact-notes"
                        name="notes"
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className={`w-full px-3.5 py-3 rounded-[12px] text-[16px] sm:text-[13.5px] transition-colors duration-200 outline-none focus-visible:ring-2 resize-y min-h-[104px] ${
                          isDark
                            ? "bg-white/[0.06] text-white placeholder:text-[#717682] hover:bg-white/[0.08] focus:bg-white/[0.09] focus-visible:ring-white/35"
                            : "bg-[#f1f2f4] text-[#0B0F17] placeholder:text-slate-400 hover:bg-[#ebedf0] focus:bg-[#e8eaee] focus-visible:ring-slate-400"
                        }`}
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-4">
                      <a
                        href="#privacy"
                        className={`text-[13px] underline underline-offset-4 transition-colors ${
                          isDark
                            ? "text-[#8e95a5] hover:text-white"
                            : "text-slate-500 hover:text-[#0B0F17]"
                        }`}
                      >
                        Privacy Policy
                      </a>

                      <button
                        type="submit"
                        className={`px-7 py-2.5 sm:py-3 rounded-[12px] text-[13.5px] font-medium tracking-tight transition-all duration-200 active:scale-[0.98] cursor-pointer outline-none focus-visible:ring-2 ${
                          isDark
                            ? "bg-white text-[#060709] hover:bg-neutral-100 focus-visible:ring-white/80"
                            : "bg-[#000000] text-white hover:bg-neutral-800 focus-visible:ring-slate-500"
                        }`}
                      >
                        Submit
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
