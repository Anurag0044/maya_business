"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { usePageLoad } from "@/context/PageLoadContext";

interface FeatureNavItem {
  id: string;
  target: string;
  label: string;
  icon: React.ReactNode;
}

const NAV_FEATURES: FeatureNavItem[] = [
  {
    id: "calls",
    target: "#maya-receptionist",
    label: "CALLS",
    icon: (
      <svg
        className="w-3.5 h-3.5 stroke-current fill-none transition-transform duration-200 group-hover:scale-105"
        viewBox="0 0 24 24"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M13 2a9 9 0 0 1 9 9" />
        <path d="M13 6a5 5 0 0 1 5 5" />
        <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
      </svg>
    ),
  },
  {
    id: "leads",
    target: "#outcomes",
    label: "LEADS",
    icon: (
      <svg
        className="w-3.5 h-3.5 stroke-current fill-none transition-transform duration-200 group-hover:scale-105"
        viewBox="0 0 24 24"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="7.2" r="3.7" />
        <ellipse cx="12" cy="16.2" rx="6.2" ry="3.8" />
      </svg>
    ),
  },
  {
    id: "appointments",
    target: "#outcomes",
    label: "APPOINTMENTS",
    icon: (
      <svg
        className="w-3.5 h-3.5 stroke-current fill-none transition-transform duration-200 group-hover:scale-105"
        viewBox="0 0 24 24"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3.5" y="4.5" width="17" height="16" rx="2.5" />
        <line x1="16" y1="2.5" x2="16" y2="5" />
        <line x1="8" y1="2.5" x2="8" y2="5" />
        <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" />
      </svg>
    ),
  },
  {
    id: "follow-ups",
    target: "#outcomes",
    label: "FOLLOW-UPS",
    icon: (
      <svg
        className="w-3.5 h-3.5 stroke-current fill-none transition-transform duration-200 group-hover:scale-105"
        viewBox="0 0 24 24"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="7.5" />
      </svg>
    ),
  },
  {
    id: "knowledge",
    target: "#maya-agent-showcase",
    label: "KNOWLEDGE",
    icon: (
      <svg
        className="w-3.5 h-3.5 stroke-current fill-none transition-transform duration-200 group-hover:scale-105"
        viewBox="0 0 24 24"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    id: "analytics",
    target: "#outcomes",
    label: "ANALYTICS",
    icon: (
      <svg
        className="w-3.5 h-3.5 stroke-current fill-none transition-transform duration-200 group-hover:scale-105"
        viewBox="0 0 24 24"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="3" y1="20" x2="21" y2="20" />
        <rect x="4.5" y="13" width="3" height="7" rx="1.5" />
        <rect x="10.5" y="5" width="3" height="15" rx="1.5" />
        <rect x="16.5" y="10" width="3" height="10" rx="1.5" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const { isPageReady } = usePageLoad();
  const shouldReduceMotion = useReducedMotion();

  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    const el = document.querySelector(href);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <motion.nav
      aria-label="Lower Navigation"
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      animate={
        isPageReady || shouldReduceMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 14 }
      }
      transition={{ duration: shouldReduceMotion ? 0 : 0.8, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-wrap lg:flex-nowrap items-center justify-between lg:justify-start gap-x-3 gap-y-2.5 sm:gap-4.5 lg:gap-5.5 select-none py-1"
    >
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-3 gap-y-2 sm:gap-4 lg:gap-5">
        {NAV_FEATURES.map((feature) => (
          <React.Fragment key={feature.id}>
            <a
              href={feature.target}
              onClick={(e) => handleSmoothScroll(e, feature.target)}
              className="group flex items-center gap-1.5 sm:gap-2.5 text-[#9ca3af] hover:text-white transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-white/50 rounded py-0.5 px-0.5 whitespace-nowrap"
            >
              <span className="shrink-0 text-white/75 group-hover:text-white transition-colors duration-200">
                {feature.icon}
              </span>
              <span className="text-[9px] sm:text-[9.5px] lg:text-[10px] font-medium tracking-[0.18em] sm:tracking-[0.22em] uppercase leading-none">
                {feature.label}
              </span>
            </a>

            {/* Delicate vertical hairline divider between items */}
            <div
              className="hidden sm:block h-3 sm:h-3.5 w-[1px] bg-white/[0.14] shrink-0"
              aria-hidden="true"
            />
          </React.Fragment>
        ))}
      </div>

      {/* Multilingual-style Apple-grade Scroll Pill */}
      <a
        href="#maya-receptionist"
        onClick={(e) => handleSmoothScroll(e, "#maya-receptionist")}
        style={{ touchAction: "manipulation" }}
        className="group ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B0E14]/75 hover:bg-[#0B0E14]/90 backdrop-blur-xl border border-white/[0.09] hover:border-white/[0.2] shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] active:scale-[0.98] transition-all duration-200 outline-none focus-visible:ring-1 focus-visible:ring-white/60 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="text-[10.5px] sm:text-[11px] font-medium tracking-[0.04em] text-white/90 group-hover:text-white leading-none">
          Explore now
        </span>

        <motion.span
          className="inline-flex items-center justify-center shrink-0"
          animate={shouldReduceMotion ? undefined : { y: [0, 1.5, 0] }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <ArrowDown
            className="w-3 h-3 text-white/90 group-hover:text-white transition-transform duration-200 group-hover:translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </motion.span>
      </a>
    </motion.nav>
  );
}
