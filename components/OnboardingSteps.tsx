"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ChevronRight,
  Check,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface StepConfig {
  id: string;
  title: string;
  description: string;
  ctaLabel?: string;
  href?: string;
}

const STEPS: StepConfig[] = [
  {
    id: "create-account",
    title: "Create your account",
    description: "Sign up, set up your business and team in minutes.",
    ctaLabel: "Get started",
    href: "/login",
  },
  {
    id: "subscribe-activate",
    title: "Subscribe and activate",
    description: "Choose the products you need and get instant access.",
    ctaLabel: "Show Pricing",
    href: "/workspace",
  },
  {
    id: "run-grow",
    title: "Run and grow",
    description:
      "Automate operations, serve customers and scale with confidence.",
  },
];

const BILLING_FEATURES: Record<
  "monthly" | "annual",
  { badge: string; items: string[] }
> = {
  monthly: {
    badge: "Flexible monthly",
    items: [
      "Month-to-month access, cancel anytime",
      "24/7 Voice Receptionist & lead triage",
      "Live calendar & CRM synchronization",
    ],
  },
  annual: {
    badge: "Priority annual",
    items: [
      "Dedicated onboarding & priority routing",
      "Unlimited multilingual voice & follow-ups",
      "Full executive insights & custom pipelines",
    ],
  },
};

function appleEase(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function CountUpMetric({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.0,
  delay = 0.08,
  reduceMotion = false,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  delay?: number;
  reduceMotion?: boolean;
}) {
  const [display, setDisplay] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(value);
      return;
    }

    let startTs: number | null = null;
    let rafId = 0;
    const delayMs = delay * 1000;
    const durationMs = duration * 1000;

    const timer = window.setTimeout(() => {
      const tick = (ts: number) => {
        if (startTs === null) startTs = ts;
        const progress = Math.min((ts - startTs) / durationMs, 1);
        setDisplay(appleEase(progress) * value);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, duration, delay, reduceMotion]);

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

function GoogleGlyph({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

function MicrosoftGlyph({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

function MayaActionPreviewPill({
  label,
  isDark,
}: {
  label: string;
  isDark: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`w-full rounded-full px-5 py-3 flex items-center justify-center gap-3.5 font-medium text-[12.5px] pointer-events-none select-none ${
        isDark
          ? "bg-white text-[#0B0F17] shadow-[0_8px_24px_rgba(255,255,255,0.08)]"
          : "bg-[#0B0F17] text-white shadow-[0_8px_24px_rgba(15,23,42,0.16)]"
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        <span>{label}</span>
        <span className="text-[12.5px] leading-none">→</span>
      </span>
    </div>
  );
}

export default function OnboardingSteps() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();
  const baseId = useId();

  const [activeIndex, setActiveIndex] = useState(0);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");

  const sectionRef = useRef<HTMLElement>(null);
  const previewStageRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isProgrammaticScrollRef = useRef(false);
  const manualMobileLockRef = useRef(false);
  const scrollResetTimerRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const computeStepFromScroll = useCallback(() => {
    if (isProgrammaticScrollRef.current) return;
    const section = sectionRef.current;
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    let progress = 0;

    if (vw >= 1024) {
      manualMobileLockRef.current = false;
      const totalScroll = Math.max(1, rect.height - vh);
      progress = Math.min(1, Math.max(0, -rect.top / totalScroll));
    } else {
      // Clear manual tap lock once user leaves the section so returning scroll-sync feels natural
      if (rect.bottom < -40 || rect.top > vh + 40) {
        manualMobileLockRef.current = false;
      }
      if (manualMobileLockRef.current) return;

      const startY = vh * 0.58;
      const endY = vh * 0.34;
      const totalTravel = Math.max(1, rect.height + startY - endY);
      progress = Math.min(1, Math.max(0, (startY - rect.top) / totalTravel));
    }

    const nextIdx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  }, []);

  useEffect(() => {
    const scheduleUpdate = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        computeStepFromScroll();
      });
    };

    const cancelProgrammaticOnManualInput = () => {
      if (isProgrammaticScrollRef.current) {
        isProgrammaticScrollRef.current = false;
        if (scrollResetTimerRef.current !== null) {
          window.clearTimeout(scrollResetTimerRef.current);
          scrollResetTimerRef.current = null;
        }
      }
    };

    computeStepFromScroll();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("wheel", cancelProgrammaticOnManualInput, { passive: true });
    window.addEventListener("touchstart", cancelProgrammaticOnManualInput, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("wheel", cancelProgrammaticOnManualInput);
      window.removeEventListener("touchstart", cancelProgrammaticOnManualInput);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (scrollResetTimerRef.current !== null) {
        window.clearTimeout(scrollResetTimerRef.current);
      }
    };
  }, [computeStepFromScroll]);

  const selectStep = useCallback(
    (idx: number, syncScroll = true) => {
      setActiveIndex(idx);

      if (!syncScroll || typeof window === "undefined") return;
      const section = sectionRef.current;
      if (!section) return;

      if (window.innerWidth >= 1024) {
        const rect = section.getBoundingClientRect();
        const sectionTop = window.scrollY + rect.top;
        const totalScroll = Math.max(0, rect.height - window.innerHeight);
        const targetProgress = [0.12, 0.5, 0.88][idx] ?? 0;
        const targetY = sectionTop + totalScroll * targetProgress;

        isProgrammaticScrollRef.current = true;
        if (scrollResetTimerRef.current !== null) {
          window.clearTimeout(scrollResetTimerRef.current);
        }
        scrollResetTimerRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
          scrollResetTimerRef.current = null;
        }, 750);

        window.scrollTo({
          top: targetY,
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
      } else {
        manualMobileLockRef.current = true;
        previewStageRef.current?.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
          block: "nearest",
        });
      }
    },
    [shouldReduceMotion]
  );

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      nextIdx = (idx + 1) % STEPS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      nextIdx = (idx - 1 + STEPS.length) % STEPS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIdx = STEPS.length - 1;
    }

    if (nextIdx !== null) {
      selectStep(nextIdx, true);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const activeStep = STEPS[activeIndex] ?? STEPS[0];

  return (
    <section
      ref={sectionRef}
      id="getting-started"
      aria-label="Getting started with MAYA Business"
      className={`relative w-full lg:min-h-[215vh] overflow-x-clip font-sans transition-colors duration-300 ${
        isDark
          ? "bg-[#060709] text-white selection:bg-neutral-800"
          : "bg-[#FFFFFF] text-[#0F172A] selection:bg-neutral-200"
      }`}
    >
      {/* Subtle architectural top hairline separator */}
      <div
        className="absolute top-0 inset-x-0 pointer-events-none select-none z-10"
        aria-hidden="true"
      >
        <div
          className="w-full h-px"
          style={{
            background: isDark
              ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)"
              : "linear-gradient(90deg, transparent, rgba(15,23,42,0.10), transparent)",
          }}
        />
      </div>

      <div className="lg:sticky lg:top-0 lg:min-h-[100dvh] lg:flex lg:items-center py-20 sm:py-28 lg:py-16 lg:pt-20">
        <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 xl:gap-16 items-center">
          {/* ================================================================= */}
          {/* LEFT COLUMN: 3 INTERACTIVE ONBOARDING STEPS                       */}
          {/* ================================================================= */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.7,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="lg:col-span-5 flex flex-col justify-center"
          >
            {/* Subtle section eyebrow matching site typography */}
            <div className="mb-4 sm:mb-5">
              <span className="text-[11px] sm:text-[11.5px] lg:text-[12px] font-medium uppercase tracking-[0.22em] inline-block animate-luxury-shimmer select-none">
                HOW IT WORKS
              </span>
            </div>

            <div
              aria-label="Onboarding steps"
              className={`border-t ${
                isDark ? "border-white/[0.08]" : "border-[#E2E8F0]"
              }`}
            >
              {STEPS.map((step, idx) => {
                const isActive = activeIndex === idx;
                const tabId = `${baseId}-tab-${step.id}`;
                const panelId = `${baseId}-panel-${step.id}`;

                return (
                  <div
                    key={step.id}
                    className={`relative border-b transition-colors duration-300 ${
                      isDark ? "border-white/[0.08]" : "border-[#E2E8F0]"
                    }`}
                  >
                    {/* Non-color shape indicator for active tab (WCAG 1.4.1) */}
                    {isActive && (
                      <motion.span
                        layoutId="onboarding-active-bar"
                        aria-hidden="true"
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.35,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`absolute left-0 top-5 bottom-5 w-[2px] rounded-full ${
                          isDark ? "bg-white" : "bg-[#0B0F17]"
                        }`}
                      />
                    )}

                    <div className="py-5 sm:py-6 pl-4 transition-all duration-300">
                      <button
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        type="button"
                        id={tabId}
                        aria-expanded={isActive}
                        aria-current={isActive ? "step" : undefined}
                        aria-controls={panelId}
                        onClick={() => selectStep(idx, true)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`w-full text-left cursor-pointer outline-none rounded-md focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-slate-400 ${
                          isDark
                            ? "focus-visible:ring-offset-[#060709]"
                            : "focus-visible:ring-offset-white"
                        }`}
                      >
                        <h2
                          className={`text-[clamp(1.38rem,2.1vw,2rem)] font-light tracking-[-0.025em] leading-[1.12] transition-colors duration-300 ${
                            isActive
                              ? isDark
                                ? "text-white"
                                : "text-[#0B0F17]"
                              : isDark
                                ? "text-[#7C8494] hover:text-[#9ca3af]"
                                : "text-[#64748B] hover:text-[#334155]"
                          }`}
                        >
                          {step.title}
                        </h2>

                        <p
                          className={`mt-2 text-[13px] sm:text-[13.5px] lg:text-[14px] leading-[1.6] font-normal max-w-[360px] transition-colors duration-300 ${
                            isActive
                              ? isDark
                                ? "text-[#9ca3af]"
                                : "text-[#475569]"
                              : isDark
                                ? "text-[#7C8494]"
                                : "text-[#64748B]"
                          }`}
                        >
                          {step.description}
                        </p>
                      </button>

                      {isActive && step.ctaLabel && step.href && (
                        <motion.div
                          initial={
                            shouldReduceMotion ? false : { opacity: 0, y: 4 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.25,
                            ease: "easeOut",
                          }}
                          className="mt-3.5"
                        >
                          <Link
                            href={step.href}
                            className={`group inline-flex items-center gap-1 text-[13px] font-medium tracking-[-0.01em] transition-colors outline-none focus-visible:underline ${
                              isDark
                                ? "text-white hover:text-neutral-300"
                                : "text-[#0B0F17] hover:text-[#334155]"
                            }`}
                          >
                            <span>{step.ctaLabel}</span>
                            <ChevronRight
                              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </Link>
                        </motion.div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* ================================================================= */}
          {/* RIGHT COLUMN: SOFT ARCHITECTURAL STAGE + FLOATING STEP PREVIEW    */}
          {/* ================================================================= */}
          <motion.div
            ref={previewStageRef}
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.985 }
            }
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.75,
              delay: shouldReduceMotion ? 0 : 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="lg:col-span-7 w-full"
          >
            <div
              className={`relative w-full rounded-2xl sm:rounded-3xl border overflow-hidden flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-14 min-h-[460px] sm:min-h-[500px] transition-colors duration-300 ${
                isDark
                  ? "bg-[#060911] border-white/[0.11] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.94)]"
                  : "bg-[#070B13] border-slate-300/80 shadow-[0_28px_72px_-16px_rgba(15,23,42,0.22),0_4px_14px_rgba(15,23,42,0.06)]"
              }`}
            >
              {/* Obsidian & Gold Eclipse Backdrop */}
              <Image
                src="/images/onboarding-eclipse-bg.jpg"
                alt=""
                aria-hidden="true"
                fill
                sizes="(max-width: 1023px) 100vw, 680px"
                className="object-cover object-center pointer-events-none select-none"
              />

              {/* Subtle Optical Vignette & Specular Rim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse 95% 95% at 50% 50%, transparent 62%, rgba(4, 7, 15, 0.32) 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
                }}
              />

              {/* Active Step Preview Card */}
              <div
                role="region"
                id={`${baseId}-panel-${activeStep.id}`}
                aria-labelledby={`${baseId}-tab-${activeStep.id}`}
                className="relative z-10 w-full max-w-[390px] select-none"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {activeIndex === 0 && (
                    <motion.div
                      key="step-create-account"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 8, scale: 0.985 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -8, scale: 0.985 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`rounded-2xl sm:rounded-[22px] border p-6 sm:p-8 backdrop-blur-xl pointer-events-none transition-colors duration-300 ${
                        isDark
                          ? "bg-[#090C14]/88 border-white/[0.12] shadow-[0_32px_84px_-16px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.09)]"
                          : "bg-white/95 border-white/85 shadow-[0_28px_70px_-14px_rgba(2,6,23,0.60),0_10px_28px_-8px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,0.95)]"
                      }`}
                    >
                      <div className="text-center mb-6">
                        <h4
                          className={`text-[20px] sm:text-[22px] font-light tracking-[-0.025em] leading-tight ${
                            isDark ? "text-white" : "text-[#0B0F17]"
                          }`}
                        >
                          Create your account
                        </h4>
                        <p
                          className={`mt-1.5 text-[12.5px] font-normal ${
                            isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                          }`}
                        >
                          Get started for free. No credit card required.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div
                          aria-hidden="true"
                          className={`w-full rounded-full px-4.5 py-2.5 text-[12.5px] border ${
                            isDark
                              ? "bg-[#0A0D14] border-white/[0.10] text-[#8E95A5]"
                              : "bg-white border-[#E2E8F0] text-[#64748B]"
                          }`}
                        >
                          Enter your work email
                        </div>

                        <MayaActionPreviewPill
                          label="Get started"
                          isDark={isDark}
                        />
                      </div>

                      {/* Divider */}
                      <div className="relative my-5 flex items-center">
                        <div
                          className={`flex-1 h-px ${
                            isDark ? "bg-white/[0.08]" : "bg-[#E2E8F0]"
                          }`}
                        />
                        <span
                          className={`px-3 text-[11px] font-normal ${
                            isDark ? "text-[#6B7280]" : "text-[#64748B]"
                          }`}
                        >
                          Or continue with
                        </span>
                        <div
                          className={`flex-1 h-px ${
                            isDark ? "bg-white/[0.08]" : "bg-[#E2E8F0]"
                          }`}
                        />
                      </div>

                      {/* SSO Options (Decorative Preview) */}
                      <div className="grid grid-cols-2 gap-3" aria-hidden="true">
                        <div
                          className={`h-10 rounded-full border flex items-center justify-center ${
                            isDark
                              ? "bg-white/[0.03] border-white/[0.10]"
                              : "bg-white border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
                          }`}
                        >
                          <GoogleGlyph className="w-4 h-4" />
                        </div>
                        <div
                          className={`h-10 rounded-full border flex items-center justify-center ${
                            isDark
                              ? "bg-white/[0.03] border-white/[0.10]"
                              : "bg-white border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
                          }`}
                        >
                          <MicrosoftGlyph className="w-4 h-4" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeIndex === 1 && (
                    <motion.div
                      key="step-subscribe-activate"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 8, scale: 0.985 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -8, scale: 0.985 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`rounded-2xl sm:rounded-[22px] border p-6 sm:p-8 backdrop-blur-xl transition-colors duration-300 ${
                        isDark
                          ? "bg-[#090C14]/88 border-white/[0.12] shadow-[0_32px_84px_-16px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.09)]"
                          : "bg-white/95 border-white/85 shadow-[0_28px_70px_-14px_rgba(2,6,23,0.60),0_10px_28px_-8px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,0.95)]"
                      }`}
                    >
                      <div className="text-center mb-5">
                        <h4
                          className={`text-[20px] sm:text-[22px] font-light tracking-[-0.025em] leading-tight ${
                            isDark ? "text-white" : "text-[#0B0F17]"
                          }`}
                        >
                          Subscribe and activate
                        </h4>
                        <p
                          className={`mt-1.5 text-[12.5px] font-normal ${
                            isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                          }`}
                        >
                          One unified suite. Instant activation.
                        </p>
                      </div>

                      {/* Apple-style Minimal Segmented Control (Interactive) */}
                      <div
                        role="group"
                        aria-label="Billing cycle"
                        className={`mx-auto w-fit rounded-full p-1 mb-5 grid grid-cols-2 text-[11.5px] font-medium border pointer-events-auto ${
                          isDark
                            ? "bg-[#0A0D14] border-white/[0.08]"
                            : "bg-[#F1F5F9]/80 border-[#E2E8F0]/80"
                        }`}
                      >
                        {(["monthly", "annual"] as const).map((cycle) => {
                          const isSelected = billingCycle === cycle;
                          return (
                            <button
                              key={cycle}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setBillingCycle(cycle)}
                              className={`relative px-4 py-1 rounded-full text-center capitalize cursor-pointer outline-none transition-colors focus-visible:ring-2 ${
                                isSelected
                                  ? isDark
                                    ? "text-white focus-visible:ring-white/70"
                                    : "text-[#0B0F17] focus-visible:ring-[#0F172A]"
                                  : isDark
                                    ? "text-[#6B7280] hover:text-[#9ca3af] focus-visible:ring-white/50"
                                    : "text-[#64748B] hover:text-[#334155] focus-visible:ring-[#0F172A]"
                              }`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="onboarding-billing-pill"
                                  transition={{
                                    duration: shouldReduceMotion ? 0 : 0.25,
                                    ease: [0.16, 1, 0.3, 1],
                                  }}
                                  className={`absolute inset-0 rounded-full ${
                                    isDark
                                      ? "bg-white/[0.12] shadow-sm"
                                      : "bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                              <span className="relative z-10">{cycle}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Clean Minimalist Suite Summary Tile */}
                      <div
                        className={`rounded-2xl border p-4 sm:p-5 mb-5 pointer-events-none ${
                          isDark
                            ? "bg-[#0A0D14]/90 border-white/[0.08]"
                            : "bg-[#F8FAFC] border-[#E2E8F0]/90"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[13.5px] font-medium tracking-[-0.01em] ${
                              isDark ? "text-white" : "text-[#0B0F17]"
                            }`}
                          >
                            MAYA Business Suite
                          </span>
                          <span
                            className={`text-[10.5px] font-medium px-2.5 py-0.5 rounded-full border ${
                              isDark
                                ? "bg-white/[0.06] border-white/[0.10] text-white/80"
                                : "bg-white border-[#E2E8F0] text-[#475569]"
                            }`}
                          >
                            {BILLING_FEATURES[billingCycle].badge}
                          </span>
                        </div>

                        <div
                          className={`my-3.5 h-px ${
                            isDark ? "bg-white/[0.07]" : "bg-[#E2E8F0]"
                          }`}
                        />

                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={billingCycle}
                            initial={
                              shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 0, y: 4 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              shouldReduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: -4 }
                            }
                            transition={{
                              duration: shouldReduceMotion ? 0 : 0.18,
                              ease: "easeOut",
                            }}
                            className="space-y-2.5"
                          >
                            {BILLING_FEATURES[billingCycle].items.map(
                              (feature) => (
                                <div
                                  key={feature}
                                  className="flex items-center gap-2.5 text-[12px]"
                                >
                                  <Check
                                    className={`w-3.5 h-3.5 shrink-0 stroke-[2.2] ${
                                      isDark ? "text-white/80" : "text-[#0B0F17]"
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span
                                    className={
                                      isDark ? "text-[#9ca3af]" : "text-[#475569]"
                                    }
                                  >
                                    {feature}
                                  </span>
                                </div>
                              )
                            )}
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      <MayaActionPreviewPill
                        label="Show Pricing"
                        isDark={isDark}
                      />
                    </motion.div>
                  )}

                  {activeIndex === 2 && (
                    <motion.div
                      key="step-run-grow"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 8, scale: 0.985 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -8, scale: 0.985 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`rounded-2xl sm:rounded-[22px] border p-6 sm:p-8 backdrop-blur-xl pointer-events-none transition-colors duration-300 ${
                        isDark
                          ? "bg-[#090C14]/88 border-white/[0.12] shadow-[0_32px_84px_-16px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.09)]"
                          : "bg-white/95 border-white/85 shadow-[0_28px_70px_-14px_rgba(2,6,23,0.60),0_10px_28px_-8px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,0.95)]"
                      }`}
                    >
                      <div className="mb-5">
                        <div className="flex items-center justify-between mb-3">
                          <span
                            className={`text-[10px] font-medium uppercase tracking-[0.2em] ${
                              isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                            }`}
                          >
                            Autonomous Engine
                          </span>
                          <span
                            className={`text-[10.5px] font-mono tabular-nums ${
                              isDark ? "text-[#8E95A5]" : "text-[#64748B]"
                            }`}
                          >
                            24/7 Active
                          </span>
                        </div>

                        <h4
                          className={`text-[21px] sm:text-[23px] font-light tracking-[-0.03em] leading-tight ${
                            isDark ? "text-white" : "text-[#0B0F17]"
                          }`}
                        >
                          Run and grow
                        </h4>
                        <p
                          className={`mt-1 text-[12.5px] font-normal leading-relaxed ${
                            isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                          }`}
                        >
                          Every enquiry captured, qualified, and compounding.
                        </p>
                      </div>

                      {/* Sculptural Hero Metric & Kinetic Curve */}
                      <div
                        className={`rounded-2xl border p-4 sm:p-5 ${
                          isDark
                            ? "bg-[#0A0D14]/90 border-white/[0.08]"
                            : "bg-[#F8FAFC] border-[#E2E8F0]/90"
                        }`}
                      >
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <div
                              className={`text-[11px] font-normal tracking-[-0.01em] ${
                                isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                              }`}
                            >
                              Conversion velocity
                            </div>
                            <div className="mt-1 flex items-baseline gap-2.5">
                              <span
                                className={`text-[30px] sm:text-[34px] font-light tracking-[-0.04em] leading-none tabular-nums ${
                                  isDark ? "text-white" : "text-[#0B0F17]"
                                }`}
                              >
                                <CountUpMetric
                                  value={3.2}
                                  decimals={1}
                                  suffix="×"
                                  duration={1.0}
                                  delay={0.08}
                                  reduceMotion={Boolean(shouldReduceMotion)}
                                />
                              </span>
                              <motion.span
                                initial={
                                  shouldReduceMotion
                                    ? false
                                    : { opacity: 0, y: 5, scale: 0.92 }
                                }
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{
                                  duration: shouldReduceMotion ? 0 : 0.35,
                                  delay: shouldReduceMotion ? 0 : 1.12,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-medium tabular-nums border ${
                                  isDark
                                    ? "bg-white/[0.07] border-white/[0.12] text-white/90"
                                    : "bg-white border-[#E2E8F0] text-[#0B0F17] shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                                }`}
                              >
                                +42%
                              </motion.span>
                            </div>
                          </div>

                          {/* Whisper-thin Precision Growth Curve */}
                          <svg
                            viewBox="0 0 120 44"
                            className="w-28 h-11 overflow-visible shrink-0"
                            aria-hidden="true"
                          >
                            <motion.path
                              d="M 2 38 C 28 36, 44 26, 68 20 C 86 15, 98 11, 114 5"
                              fill="none"
                              stroke={isDark ? "#FFFFFF" : "#0B0F17"}
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              initial={
                                shouldReduceMotion
                                  ? { pathLength: 1, opacity: 1 }
                                  : { pathLength: 0, opacity: 0.25 }
                              }
                              animate={{ pathLength: 1, opacity: 1 }}
                              transition={{
                                pathLength: {
                                  duration: shouldReduceMotion ? 0 : 1.0,
                                  delay: shouldReduceMotion ? 0 : 0.08,
                                  ease: [0.16, 1, 0.3, 1],
                                },
                                opacity: { duration: 0.25 },
                              }}
                            />
                            <motion.circle
                              cx="114"
                              cy="5"
                              r="5"
                              fill={
                                isDark
                                  ? "rgba(255,255,255,0.14)"
                                  : "rgba(11,15,23,0.10)"
                              }
                              initial={
                                shouldReduceMotion
                                  ? { scale: 1, opacity: 1 }
                                  : { scale: 0, opacity: 0 }
                              }
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                type: "spring",
                                stiffness: 360,
                                damping: 22,
                                delay: shouldReduceMotion ? 0 : 1.0,
                              }}
                            />
                            <motion.circle
                              cx="114"
                              cy="5"
                              r="2.2"
                              fill={isDark ? "#FFFFFF" : "#0B0F17"}
                              initial={
                                shouldReduceMotion
                                  ? { scale: 1, opacity: 1 }
                                  : { scale: 0, opacity: 0 }
                              }
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 22,
                                delay: shouldReduceMotion ? 0 : 1.0,
                              }}
                            />
                          </svg>
                        </div>
                      </div>

                      {/* Paired Architectural Micro-Tiles */}
                      <div className="grid grid-cols-2 gap-2.5 mt-2.5">
                        <div
                          className={`rounded-xl border px-3.5 py-3 ${
                            isDark
                              ? "bg-[#0A0D14]/70 border-white/[0.07]"
                              : "bg-[#F8FAFC] border-[#E2E8F0]/80"
                          }`}
                        >
                          <div
                            className={`text-[11px] ${
                              isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                            }`}
                          >
                            Response time
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span
                              className={`text-[16px] font-light tracking-[-0.02em] tabular-nums ${
                                isDark ? "text-white" : "text-[#0B0F17]"
                              }`}
                            >
                              <CountUpMetric
                                value={0.8}
                                decimals={1}
                                prefix="< "
                                suffix="s"
                                duration={0.85}
                                delay={0.14}
                                reduceMotion={Boolean(shouldReduceMotion)}
                              />
                            </span>
                            <motion.span
                              initial={
                                shouldReduceMotion
                                  ? false
                                  : { opacity: 0, y: 4, scale: 0.92 }
                              }
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.32,
                                delay: shouldReduceMotion ? 0 : 1.18,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className={`px-2 py-0.5 rounded-full text-[9.5px] font-medium border ${
                                isDark
                                  ? "bg-white/[0.05] border-white/[0.10] text-white/75"
                                  : "bg-white border-[#E2E8F0] text-[#475569]"
                              }`}
                            >
                              Instant
                            </motion.span>
                          </div>
                        </div>

                        <div
                          className={`rounded-xl border px-3.5 py-3 ${
                            isDark
                              ? "bg-[#0A0D14]/70 border-white/[0.07]"
                              : "bg-[#F8FAFC] border-[#E2E8F0]/80"
                          }`}
                        >
                          <div
                            className={`text-[11px] ${
                              isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                            }`}
                          >
                            Follow-up rate
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span
                              className={`text-[16px] font-light tracking-[-0.02em] tabular-nums ${
                                isDark ? "text-white" : "text-[#0B0F17]"
                              }`}
                            >
                              <CountUpMetric
                                value={100}
                                suffix="%"
                                duration={0.95}
                                delay={0.18}
                                reduceMotion={Boolean(shouldReduceMotion)}
                              />
                            </span>
                            <motion.span
                              initial={
                                shouldReduceMotion
                                  ? false
                                  : { opacity: 0, y: 4, scale: 0.92 }
                              }
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.32,
                                delay: shouldReduceMotion ? 0 : 1.24,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className={`px-2 py-0.5 rounded-full text-[9.5px] font-medium border ${
                                isDark
                                  ? "bg-white/[0.05] border-white/[0.10] text-white/75"
                                  : "bg-white border-[#E2E8F0] text-[#475569]"
                              }`}
                            >
                              Synced
                            </motion.span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      </div>
    </section>
  );
}
