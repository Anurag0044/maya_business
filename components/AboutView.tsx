"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useTheme } from "@/context/ThemeContext";
import { usePageLoad } from "@/context/PageLoadContext";

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const PILLARS = [
  {
    eyebrow: "01 · MISSION",
    title: "Every enquiry handled",
    summary:
      "Businesses lose momentum when calls go unanswered or leads sit idle. MAYA responds immediately across voice and messaging so no opportunity slips away.",
  },
  {
    eyebrow: "02 · CRAFT",
    title: "Engineered for clarity",
    summary:
      "Software should reduce operational noise rather than add to it. Every screen focuses on real conversations, clean schedules, and decisive outcomes.",
  },
  {
    eyebrow: "03 · CONTINUITY",
    title: "Built to work with your team",
    summary:
      "From front-desk intake and appointment booking to timely follow-ups, MAYA automates the repetitive steps while keeping your team effortlessly in control.",
  },
];

export default function AboutView() {
  const { theme } = useTheme();
  const { setPageReady } = usePageLoad();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setPageReady(true);
  }, [setPageReady]);

  return (
    <div
      className={`min-h-dvh flex flex-col justify-between font-sans transition-colors duration-300 ${
        isDark ? "bg-[#060709] text-white" : "bg-[#FFFFFF] text-[#0B0F17]"
      }`}
    >
      {/* Subtle Top Cold-Aura Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[340px] z-0"
        style={{
          background: isDark
            ? "radial-gradient(ellipse 60% 55% at 50% -10%, rgba(148, 197, 255, 0.075), rgba(148, 163, 184, 0.025) 50%, transparent 80%)"
            : "radial-gradient(ellipse 60% 55% at 50% -10%, rgba(15, 23, 42, 0.04), rgba(100, 116, 139, 0.015) 50%, transparent 80%)",
        }}
      />

      <Navbar />

      <main className="relative z-10 flex-1 flex items-center pt-16 sm:pt-20">
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-10 py-10 sm:py-16">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: EASE_EXPO }}
            className="max-w-3xl"
          >
            <p
              className={`text-[11px] font-medium uppercase tracking-[0.22em] mb-3 ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              ABOUT MAYA
            </p>

            <h1 className="text-[clamp(2.15rem,4vw,3.5rem)] font-light tracking-[-0.03em] leading-[1.06] text-balance">
              <span className="block">Built for calm,</span>
              <span className={isDark ? "block text-[#7c869a]" : "block text-slate-500"}>
                continuous operations.
              </span>
            </h1>

            <p
              className={`mt-4.5 text-[15px] sm:text-[16.5px] leading-[1.65] font-normal max-w-2xl ${
                isDark ? "text-[#9ca3af]" : "text-[#475569]"
              }`}
            >
              MAYA Business brings voice reception, structured workflows, and
              front-desk intelligence into one unified workspace — giving growing
              teams the focus to serve customers better.
            </p>
          </motion.div>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PILLARS.map((pillar, index) => (
              <motion.section
                key={pillar.eyebrow}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.55,
                  delay: shouldReduceMotion ? 0 : 0.07 * index,
                  ease: EASE_EXPO,
                }}
                className={`rounded-[22px] p-6 sm:p-7 border transition-colors duration-300 ${
                  isDark
                    ? "bg-[#0b0e14]/85 border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                    : "bg-slate-50/75 border-slate-200/90 shadow-xs"
                }`}
              >
                <p
                  className={`text-[10.5px] font-medium uppercase tracking-[0.2em] ${
                    isDark ? "text-[#717682]" : "text-slate-500"
                  }`}
                >
                  {pillar.eyebrow}
                </p>
                <h2 className="mt-3 text-[18px] font-medium tracking-[-0.015em]">
                  {pillar.title}
                </h2>
                <p
                  className={`mt-2.5 text-[13.5px] leading-[1.6] ${
                    isDark ? "text-[#9ca3af]" : "text-slate-600"
                  }`}
                >
                  {pillar.summary}
                </p>
              </motion.section>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link
              href="/contact"
              className={`group inline-flex items-center gap-2 px-5.5 py-2.5 rounded-full text-[13px] font-medium tracking-tight transition-all duration-200 active:scale-[0.98] outline-none focus-visible:ring-2 ${
                isDark
                  ? "bg-white text-[#060709] hover:bg-neutral-100 focus-visible:ring-white/80"
                  : "bg-[#0B0F17] text-white hover:bg-slate-800 focus-visible:ring-slate-500"
              }`}
            >
              <span>Talk to our team</span>
              <ArrowUpRight
                aria-hidden="true"
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
