"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import GhostFibers from "./GhostFibers";
import MayaWordmark from "./MayaWordmark";

export default function ClosingShowcase() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Get started with MAYA Business"
      className={`relative w-full overflow-hidden font-sans select-none transition-colors duration-300 ${
        isDark
          ? "bg-[#060709] text-white"
          : "bg-[#FFFFFF] text-[#0F172A]"
      }`}
    >
      {/* Architectural top hairline transition */}
      <div
        className="absolute top-0 inset-x-0 pointer-events-none select-none z-20"
        aria-hidden="true"
      >
        <div
          className="w-full h-px"
          style={{
            background: isDark
              ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)"
              : "linear-gradient(90deg, transparent, rgba(15,23,42,0.12), transparent)",
          }}
        />
      </div>

      {/* Interactive 600px GhostFibers Canvas Stage */}
      <div style={{ width: "100%", height: "600px", position: "relative" }}>
        <GhostFibers
          glowColor={isDark ? "#94a3b8" : "#475569"}
          layers={3}
          twist={1.2}
          threads={72}
          fiberStyle="dots"
          depthOfField={0.85}
          hoverEffect="focus"
          intro={true}
          mouseInteraction={true}
          lightMode={!isDark}
          brightness={isDark ? 1 : 1.15}
          lineColor={isDark ? "#ffffff" : "#0B0F17"}
          secondaryColor={isDark ? "#ffffff" : "#334155"}
        />

        {/* Focal backdrop scrim so copy reads crisply over strands in both modes */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? "radial-gradient(ellipse 62% 52% at 50% 50%, rgba(6, 7, 9, 0.80) 0%, rgba(6, 7, 9, 0.44) 52%, rgba(6, 7, 9, 0.0) 100%)"
              : "radial-gradient(ellipse 62% 52% at 50% 50%, rgba(255, 255, 255, 0.84) 0%, rgba(255, 255, 255, 0.48) 52%, rgba(255, 255, 255, 0.0) 100%)",
          }}
        />

        {/* Foreground Editorial Content (pointer-events-none preserves live fiber focus anywhere) */}
        <div className="absolute inset-0 z-10 flex items-center justify-center px-6 sm:px-10 lg:px-14 pointer-events-none">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.7,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`max-w-2xl mx-auto text-center flex flex-col items-center ${
              isDark
                ? "drop-shadow-[0_4px_24px_rgba(6,7,9,0.9)]"
                : "drop-shadow-[0_2px_18px_rgba(255,255,255,0.95)]"
            }`}
          >
            <div className="mb-3">
              <span
                className={`text-[11px] sm:text-[11.5px] lg:text-[12px] font-medium uppercase tracking-[0.22em] inline-block ${
                  isDark ? "text-slate-300/90" : "text-[#64748B]"
                }`}
              >
                BUILT FOR CONTINUITY
              </span>
            </div>

            <h2
              className={`text-[clamp(2.05rem,3.4vw,3.45rem)] font-light tracking-[-0.03em] leading-[1.03] ${
                isDark ? "text-white" : "text-[#0B0F17]"
              }`}
            >
              <span className="block">One voice.</span>
              <span
                className={`block ${
                  isDark ? "text-[#CBD5E1]" : "text-[#475569]"
                }`}
              >
                Every conversation handled.
              </span>
            </h2>

            <p
              className={`mt-4 text-[13.5px] sm:text-[14.5px] leading-[1.6] font-normal max-w-[460px] ${
                isDark ? "text-slate-300" : "text-[#475569]"
              }`}
            >
              Built for the moments you can&apos;t afford to miss — calm,
              responsive, and quietly keeping your business in motion.
            </p>

            {/* Documentation CTA */}
            <div className="mt-7 flex items-center justify-center pointer-events-auto">
              <Link
                href="/docs"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-medium text-[12.5px] border backdrop-blur-md active:scale-[0.98] transition-all duration-300 outline-none focus-visible:ring-2 ${
                  isDark
                    ? "border-white/15 bg-white/[0.05] text-white hover:border-white/30 hover:bg-white/[0.10] focus-visible:ring-white/60"
                    : "border-slate-300/90 bg-white/85 text-[#0B0F17] hover:border-slate-400 hover:bg-slate-100 shadow-sm focus-visible:ring-[#0F172A]"
                }`}
              >
                <span>Read docs</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Minimalist Architectural Footer */}
      <footer
        className={`relative z-10 border-t transition-colors duration-300 ${
          isDark
            ? "border-white/[0.07] bg-[#060709]"
            : "border-slate-200/80 bg-[#FFFFFF]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px]">
          <MayaWordmark
            className={`h-3 w-auto ${
              isDark ? "text-white/85" : "text-[#0B0F17]"
            }`}
          />

          <span className="text-[11.5px] text-[#64748B]">
            © {new Date().getFullYear()} MAYA Business
          </span>
        </div>
      </footer>
    </section>
  );
}
