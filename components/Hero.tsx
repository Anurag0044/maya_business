"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import Metrics from "./Metrics";
import FitteeIcon from "./FitteeIcon";
import { usePageLoad } from "@/context/PageLoadContext";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: "easeOut" },
  },
};

const reducedVariants: Variants = {
  hidden: { opacity: 1, y: 0, filter: "blur(0px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export default function Hero() {
  const { isPageReady } = usePageLoad();
  const shouldReduceMotion = useReducedMotion();

  const handleSeeInAction = () => {
    const target = document.querySelector("#maya-receptionist");
    target?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  const activeItemVariants = shouldReduceMotion ? reducedVariants : itemVariants;

  return (
    <motion.div
      variants={shouldReduceMotion ? undefined : containerVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate={isPageReady || shouldReduceMotion ? "visible" : "hidden"}
      className="flex flex-col justify-center max-w-xl z-10 select-none"
    >
      {/* Eyebrow: Specular Shiny Text Sweep */}
      <motion.div variants={activeItemVariants} className="mb-2.5 sm:mb-3">
        <span className="text-[11.5px] sm:text-[12.5px] lg:text-[13px] font-medium uppercase tracking-[0.22em] inline-block animate-shiny-text select-none">
          Operate Business with MΛYΛ
        </span>
      </motion.div>

      {/* Main Headline */}
      <motion.h1
        variants={activeItemVariants}
        className="text-[clamp(2.25rem,3.6vw,3.85rem)] font-light tracking-[-0.03em] leading-[0.98] text-white"
      >
        <div>More</div>
        <div>Business.</div>
        <div className="text-[#8a93a6] sm:text-[#6f788c]">Less Work.</div>
      </motion.h1>

      {/* Sub-headline / Value Proposition */}
      <motion.p
        variants={activeItemVariants}
        className="mt-3 sm:mt-3.5 lg:mt-4 text-[#b3bac6] sm:text-[#9ca3af] text-[13px] sm:text-[13.5px] lg:text-[14px] leading-[1.6] max-w-[430px] font-normal"
      >
        MAYA Business is your always-on AI receptionist, lead manager and
        operations partner — so you can focus on what truly matters.
      </motion.p>

      {/* CTAs */}
      <motion.div
        variants={activeItemVariants}
        className="flex items-center gap-5 sm:gap-6 my-4.5 sm:my-5 lg:my-6"
      >
        {/* Primary CTA Button */}
        <Link
          href="/workspace"
          className="group inline-flex items-center gap-2 px-5 py-2 sm:px-5.5 sm:py-2 rounded-full bg-white text-black font-medium text-[12.5px] hover:bg-neutral-100 active:scale-[0.98] transition-all duration-300 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <span>Get started</span>
          <span
            aria-hidden="true"
            className="text-[12.5px] leading-none transition-transform duration-200 group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>

        {/* Secondary Action CTA */}
        <button
          type="button"
          onClick={handleSeeInAction}
          className="group flex items-center gap-3 text-left outline-none focus-visible:ring-1 focus-visible:ring-white/60 rounded-full pr-2 cursor-pointer"
        >
          <div className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-full border border-white/20 bg-white/[0.06] flex items-center justify-center group-hover:border-white/35 group-hover:bg-white/[0.1] transition-all duration-300">
            <svg
              className="w-2.5 h-2.5 text-white fill-current ml-0.5"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-[12.5px] font-medium text-white group-hover:text-white/90 transition-colors">
              See it in action
            </span>
            <span className="text-[10.5px] text-[#9ca3af] font-normal leading-none mt-0.5">
              2 min
            </span>
          </div>
        </button>
      </motion.div>

      {/* Metrics Row */}
      <motion.div variants={activeItemVariants}>
        <Metrics />
      </motion.div>

      {/* Companies Consulted */}
      <motion.div
        variants={activeItemVariants}
        className="mt-5 pt-4 border-t border-white/[0.1] flex items-center gap-4"
      >
        <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#9ca3af] whitespace-nowrap">
          Companies Consulted
        </span>
        <span aria-hidden="true" className="h-3.5 w-[1px] bg-white/[0.14] shrink-0" />
        <a
          href="https://www.fittee.in/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Fittee — consulted customer website (opens in a new tab)"
          className="group inline-flex items-center opacity-90 hover:opacity-100 transition-opacity duration-200 outline-none focus-visible:ring-1 focus-visible:ring-white/60 rounded-lg py-0.5 px-1"
        >
          <FitteeIcon className="h-8 sm:h-9 w-auto shrink-0 transition-transform duration-200 group-hover:scale-105" />
        </a>
      </motion.div>
    </motion.div>
  );
}
