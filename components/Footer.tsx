"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { usePageLoad } from "@/context/PageLoadContext";
import MayaWordmark from "./MayaWordmark";

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface FooterLinkItem {
  label: string;
  href: string;
  externalArrow?: boolean;
}

interface FooterGroup {
  title: string;
  links: FooterLinkItem[];
}

const FOOTER_GROUPS: FooterGroup[] = [
  {
    title: "Product",
    links: [
      { label: "MAYA Receptionist", href: "/#maya-receptionist" },
      { label: "MAYA Agent", href: "/#maya-agent-showcase" },
      { label: "MAYA Frontdesk", href: "/#workspace-showcase" },
    ],
  },
  {
    title: "Architecture",
    links: [
      { label: "Outcomes", href: "/#outcomes" },
      { label: "Onboarding", href: "/#getting-started" },
      { label: "About Us", href: "/about" },
    ],
  },
  {
    title: "Access",
    links: [
      { label: "Sign in", href: "/login", externalArrow: true },
      { label: "Open Workspace", href: "/workspace", externalArrow: true },
    ],
  },
];

const SOCIAL_LINKS: Array<{
  name: string;
  href: string;
  renderIcon: () => React.ReactNode;
}> = [
  {
    name: "X",
    href: "https://x.com",
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-3.5 h-3.5"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/mayabusiness45?avpt=MTJqeDFsNDZvOW1i",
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
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/maya-business/",
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-3.5 h-3.5"
        aria-hidden="true"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const { theme } = useTheme();
  const { isPageReady } = usePageLoad();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const footerRef = useRef<HTMLElement>(null);
  const footerInView = useInView(footerRef, { once: true, amount: 0.22 });
  const horizonRevealed =
    Boolean(shouldReduceMotion) || (footerInView && isPageReady);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.45,
  });
  const auraParallaxY = useTransform(smoothScroll, [0, 1], [-18, 0]);
  const auraScrollOpacity = useTransform(smoothScroll, [0, 0.65, 1], [0.45, 0.85, 1]);

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [isMayaHovered, setIsMayaHovered] = useState(false);

  const rawCursorX = useMotionValue(490);
  const rawCursorY = useMotionValue(90);
  const smoothCursorX = useSpring(rawCursorX, { stiffness: 220, damping: 28, mass: 0.4 });
  const smoothCursorY = useSpring(rawCursorY, { stiffness: 220, damping: 28, mass: 0.4 });
  const shineMask = useMotionTemplate`radial-gradient(280px circle at ${smoothCursorX}px ${smoothCursorY}px, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.45) 45%, transparent 78%)`;

  const handleMayaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rawCursorX.set(e.clientX - rect.left);
    rawCursorY.set(e.clientY - rect.top);
  };

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("/#")) return;
    const hash = href.slice(1);
    const target = document.querySelector(hash);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
      });
      window.history.replaceState(null, "", hash);
    }
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
    setEmail("");
  };

  return (
    <footer
      ref={footerRef}
      className={`relative z-10 overflow-hidden transition-colors duration-300 ${
        isDark ? "bg-[#060709] text-white" : "bg-[#FFFFFF] text-[#0B0F17]"
      }`}
    >
      {/* 1. Cold Aura Top Specular Horizon Hairline */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { opacity: 0, scaleX: 0.18 }}
        animate={
          horizonRevealed
            ? { opacity: 1, scaleX: 1 }
            : { opacity: 0, scaleX: 0.18 }
        }
        transition={{ duration: shouldReduceMotion ? 0 : 1.1, ease: EASE_EXPO }}
        className="pointer-events-none absolute top-0 inset-x-0 h-px z-20 origin-center"
        style={{
          background: isDark
            ? "linear-gradient(90deg, transparent 6%, rgba(148, 163, 184, 0.16) 28%, rgba(226, 232, 240, 0.44) 50%, rgba(148, 163, 184, 0.16) 72%, transparent 94%)"
            : "linear-gradient(90deg, transparent 6%, rgba(15, 23, 42, 0.08) 28%, rgba(15, 23, 42, 0.22) 50%, rgba(15, 23, 42, 0.08) 72%, transparent 94%)",
        }}
      />

      {/* Focused Horizon Light Sweep & Subtle Halo */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { opacity: 0, scaleX: 0.28 }}
        animate={
          horizonRevealed
            ? {
                opacity: shouldReduceMotion ? 0.55 : [0, 0.9, 0.55],
                scaleX: 1,
              }
            : { opacity: 0, scaleX: 0.28 }
        }
        transition={{ duration: shouldReduceMotion ? 0 : 1.4, ease: EASE_EXPO }}
        className="pointer-events-none absolute -top-0.5 inset-x-0 h-[3px] z-20 origin-center blur-[3px]"
        style={{
          background: isDark
            ? "linear-gradient(90deg, transparent 18%, rgba(148, 197, 255, 0.18) 38%, rgba(226, 232, 240, 0.36) 50%, rgba(148, 197, 255, 0.18) 62%, transparent 82%)"
            : "linear-gradient(90deg, transparent 18%, rgba(148, 163, 184, 0.18) 38%, rgba(100, 116, 139, 0.24) 50%, rgba(148, 163, 184, 0.18) 62%, transparent 82%)",
        }}
      />

      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: "-55%", opacity: 0 }}
          animate={
            horizonRevealed
              ? { x: "155%", opacity: [0, 0.95, 0] }
              : { x: "-55%", opacity: 0 }
          }
          transition={{ duration: 1.7, delay: 0.12, ease: EASE_EXPO }}
          className="pointer-events-none absolute top-0 left-0 w-[36%] h-[2px] z-20 blur-[1px]"
          style={{
            background: isDark
              ? "linear-gradient(90deg, transparent, rgba(186, 230, 253, 0.45), rgba(255, 255, 255, 0.65), rgba(186, 230, 253, 0.45), transparent)"
              : "linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.28), rgba(15, 23, 42, 0.24), rgba(148, 163, 184, 0.28), transparent)",
          }}
        />
      )}

      {/* 2. Restrained Cold-Aura Atmospheric Mist Wash (No Whiteout) */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={
          horizonRevealed
            ? { opacity: 1, scale: 1 }
            : { opacity: 0, scale: 0.96 }
        }
        transition={{ duration: shouldReduceMotion ? 0 : 1.25, ease: EASE_EXPO }}
        style={
          shouldReduceMotion
            ? {
                background: isDark
                  ? "radial-gradient(ellipse 56% 48% at 50% -4%, rgba(125, 211, 252, 0.065), rgba(148, 163, 184, 0.024) 48%, transparent 76%)"
                  : "radial-gradient(ellipse 62% 52% at 50% -6%, rgba(15, 23, 42, 0.045), rgba(100, 116, 139, 0.025) 48%, transparent 78%)",
              }
            : {
                y: auraParallaxY,
                opacity: auraScrollOpacity,
                background: isDark
                  ? "radial-gradient(ellipse 56% 48% at 50% -4%, rgba(125, 211, 252, 0.065), rgba(148, 163, 184, 0.024) 48%, transparent 76%)"
                  : "radial-gradient(ellipse 62% 52% at 50% -6%, rgba(15, 23, 42, 0.045), rgba(100, 116, 139, 0.025) 48%, transparent 78%)",
              }
        }
        className="pointer-events-none absolute inset-x-0 top-0 h-[300px] origin-top"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        animate={
          horizonRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
        }
        transition={{ duration: shouldReduceMotion ? 0 : 0.78, ease: EASE_EXPO }}
        className="relative z-10 max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 sm:pt-20"
      >
        {/* Upper Editorial Band: Identity + Scannable Directory */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-12 lg:gap-16 pb-14 sm:pb-16">
          {/* Brand Signature & Cold Optical Status */}
          <div className="max-w-sm">
            <div className="inline-flex items-center gap-2.5 select-none">
              <svg
                viewBox="25 80 460 350"
                className="h-5 w-auto"
                shapeRendering="geometricPrecision"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id={`footer-blade-${uid}`}
                    x1="0%"
                    y1="100%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop
                      offset="0%"
                      stopColor={isDark ? "#7DD3FC" : "#64748B"}
                    />
                    <stop
                      offset="55%"
                      stopColor={isDark ? "#E2E8F0" : "#334155"}
                    />
                    <stop
                      offset="100%"
                      stopColor={isDark ? "#FFFFFF" : "#0F172A"}
                    />
                  </linearGradient>
                  <linearGradient
                    id={`footer-chev-${uid}`}
                    x1="0%"
                    y1="100%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop
                      offset="0%"
                      stopColor={isDark ? "#64748B" : "#475569"}
                    />
                    <stop
                      offset="100%"
                      stopColor={isDark ? "#FFFFFF" : "#0F172A"}
                    />
                  </linearGradient>
                </defs>
                <path
                  d="M 29 427 L 144 373 L 361 85 Q 215 245 29 427 Z"
                  fill={`url(#footer-blade-${uid})`}
                />
                <path
                  d="M 184 388 L 328 214 L 482 420 L 328 259 Z"
                  fill={`url(#footer-chev-${uid})`}
                />
              </svg>

              <span
                aria-hidden="true"
                className={`h-4 w-px ${
                  isDark ? "bg-white/15" : "bg-slate-300"
                }`}
              />

              <MayaWordmark
                gradient
                isDark={isDark}
                className="h-3.5 w-auto"
              />
            </div>

            <p
              className={`mt-4 text-[14.5px] sm:text-[15px] leading-[1.6] font-light tracking-[-0.01em] ${
                isDark ? "text-[#9ca3af]" : "text-[#475569]"
              }`}
            >
              Voice intelligence and front-desk automation, engineered for quiet
              clarity.
            </p>

            {/* Minimal Cold-Aura Email Sender Bar */}
            <div className="mt-6 w-full max-w-[360px]">
              <p
                className={`mb-2.5 text-[11px] font-medium uppercase tracking-[0.18em] select-none ${
                  isDark ? "text-[#717682]" : "text-slate-400"
                }`}
              >
                Get monthly updates
              </p>

              {sent ? (
                <div
                  className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-full border backdrop-blur-xl text-[12.5px] ${
                    isDark
                      ? "bg-white/[0.04] border-sky-300/25 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "bg-slate-50/95 border-sky-500/25 text-[#0B0F17] shadow-2xs"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    <Check
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isDark ? "text-sky-300" : "text-sky-600"
                      }`}
                    />
                    <span className="truncate">Thanks — we&apos;ll be in touch.</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className={`text-[11px] font-medium shrink-0 transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                      isDark
                        ? "text-[#8e95a5] hover:text-white"
                        : "text-slate-500 hover:text-[#0B0F17]"
                    }`}
                  >
                    Reset
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleEmailSubmit}
                  className={`w-full flex items-center p-1.5 rounded-full border backdrop-blur-xl transition-[border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isDark
                      ? "bg-white/[0.035] border-white/[0.11] hover:border-white/[0.18] focus-within:border-white/[0.26] focus-within:bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "bg-slate-50/90 border-slate-200/95 hover:border-slate-300 focus-within:border-slate-400 focus-within:bg-white shadow-2xs"
                  }`}
                >
                  <label className="flex-1 min-w-0">
                    <span className="sr-only">Work email address</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className={`w-full bg-transparent pl-3.5 pr-2 py-1 text-[13px] focus:outline-none ${
                        isDark
                          ? "text-white placeholder:text-[#717682]"
                          : "text-[#0B0F17] placeholder:text-slate-400"
                      }`}
                    />
                  </label>
                  <button
                    type="submit"
                    aria-label="Send email"
                    className={`group inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-medium tracking-[-0.01em] transition-[background-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] shrink-0 cursor-pointer outline-none focus-visible:ring-2 ${
                      isDark
                        ? "bg-white text-[#0B0F17] hover:bg-neutral-100 hover:shadow-[0_4px_16px_rgba(255,255,255,0.16)] focus-visible:ring-white/70"
                        : "bg-[#0B0F17] text-white hover:bg-slate-800 hover:shadow-[0_6px_18px_rgba(15,23,42,0.18)] focus-visible:ring-slate-500"
                    }`}
                  >
                    <span>Send</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="w-3 h-3 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
                    />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* 3-Column Apple-Clean Directory */}
          <nav
            aria-label="Footer Navigation"
            onMouseLeave={() => setHoveredLink(null)}
            className="grid grid-cols-2 sm:grid-cols-3 gap-10 sm:gap-14 lg:gap-16"
          >
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-3">
                <h3
                  className={`text-[11px] font-medium uppercase tracking-[0.18em] select-none ${
                    isDark ? "text-[#717682]" : "text-slate-400"
                  }`}
                >
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-1">
                  {group.links.map((item) => {
                    const isHovered = hoveredLink === item.label;
                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={(e) => handleAnchorClick(e, item.href)}
                          onMouseEnter={() => setHoveredLink(item.label)}
                          onFocus={() => setHoveredLink(item.label)}
                          onBlur={() => setHoveredLink(null)}
                          className={`group relative inline-flex items-center gap-1.5 px-2.5 py-1.5 -mx-2.5 rounded-lg text-[13.5px] font-normal tracking-[-0.005em] outline-none focus-visible:ring-1 ${
                            isDark
                              ? "focus-visible:ring-white/40"
                              : "focus-visible:ring-slate-400"
                          }`}
                        >
                          {isHovered && (
                            <motion.span
                              layoutId="footerDirectoryPill"
                              aria-hidden="true"
                              className={`absolute inset-0 rounded-lg pointer-events-none ${
                                isDark
                                  ? "bg-white/[0.06] border border-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                                  : "bg-slate-100/90 border border-slate-200/70"
                              }`}
                              transition={
                                shouldReduceMotion
                                  ? { duration: 0 }
                                  : {
                                      type: "spring",
                                      stiffness: 260,
                                      damping: 28,
                                      mass: 0.75,
                                    }
                              }
                            />
                          )}
                          <span
                            className={`relative z-10 transition-[color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isHovered
                                ? isDark
                                  ? "text-white translate-x-0.5"
                                  : "text-[#0B0F17] translate-x-0.5"
                                : isDark
                                  ? "text-[#9ca3af]"
                                  : "text-[#475569]"
                            }`}
                          >
                            {item.label}
                          </span>
                          {item.externalArrow && (
                            <ArrowUpRight
                              aria-hidden="true"
                              className={`relative z-10 w-3 h-3 transition-[opacity,transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isHovered
                                  ? isDark
                                    ? "opacity-100 text-white translate-x-0.5 -translate-y-0.5"
                                    : "opacity-100 text-[#0B0F17] translate-x-0.5 -translate-y-0.5"
                                  : "opacity-45"
                              }`}
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Hairline Divider & Baseline Row */}
        <div
          className="h-px w-full"
          style={{
            background: isDark
              ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.09) 20%, rgba(186,230,253,0.14) 50%, rgba(255,255,255,0.09) 80%, transparent)"
              : "linear-gradient(90deg, transparent, rgba(15,23,42,0.08) 20%, rgba(15,23,42,0.14) 50%, rgba(15,23,42,0.08) 80%, transparent)",
          }}
        />

        <div
          className={`py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] ${
            isDark ? "text-[#717682]" : "text-[#64748B]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
            <span suppressHydrationWarning>
              © {new Date().getFullYear()} MAYA Business
            </span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <a
              href="#terms"
              className={`transition-colors duration-200 outline-none focus-visible:ring-1 rounded px-1 -mx-1 ${
                isDark
                  ? "hover:text-white focus-visible:ring-white/40"
                  : "hover:text-[#0B0F17] focus-visible:ring-slate-400"
              }`}
            >
              Terms &amp; Conditions
            </a>
          </div>

          <div className="flex items-center gap-3.5" aria-label="Social Links">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.name}
                className={`p-1.5 -m-1 inline-flex items-center justify-center transition-colors duration-200 outline-none focus-visible:ring-1 rounded-md ${
                  isDark
                    ? "text-[#8e95a5] hover:text-white focus-visible:ring-white/40"
                    : "text-slate-500 hover:text-[#0B0F17] focus-visible:ring-slate-400"
                }`}
              >
                {item.renderIcon()}
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      {/* 3. Monumental Etched Cold-Aura Silhouette Floor */}
      <div
        aria-hidden="true"
        className="select-none relative z-0 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 pt-2 pb-4 sm:pb-6 flex justify-center overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.38) 58%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.38) 58%, transparent 100%)",
        }}
      >
        <div
          onMouseEnter={() => setIsMayaHovered(true)}
          onMouseLeave={() => setIsMayaHovered(false)}
          onMouseMove={handleMayaMouseMove}
          className="relative w-full max-w-[980px] cursor-default"
        >
          <MayaWordmark
            gradient
            isDark={isDark}
            className={`w-full h-auto transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isMayaHovered ? "opacity-[0.09]" : "opacity-[0.045]"
            }`}
          />

          {!shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                opacity: isMayaHovered ? 1 : 0,
                maskImage: shineMask,
                WebkitMaskImage: shineMask,
              }}
            >
              <MayaWordmark
                gradient
                isDark={isDark}
                className={`w-full h-auto ${
                  isDark
                    ? "opacity-[0.42] drop-shadow-[0_0_24px_rgba(186,230,253,0.35)]"
                    : "opacity-[0.32] drop-shadow-[0_0_18px_rgba(15,23,42,0.16)]"
                }`}
              />
            </motion.div>
          )}
        </div>
      </div>
    </footer>
  );
}
