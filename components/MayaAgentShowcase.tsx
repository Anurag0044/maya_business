"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import MayaWorkspaceAnimation from "./MayaWorkspaceAnimation";
import MayaWordmark from "./MayaWordmark";
import AccordionGallery, { type AccordionGalleryItem } from "./AccordionGallery";
import {
  HandlesCallsScene,
  BooksAppointmentsScene,
  QualifiesLeadsScene,
  AutomatesFollowupsScene,
  ProvidesInsightsScene,
} from "./OutcomeCardScenes";

const ACCORDION_ITEMS: AccordionGalleryItem[] = [
  {
    eyebrow: "VOICE RECEPTION",
    label: "Handles Calls",
    description:
      "Answers naturally across languages, captures caller intent, and resolves enquiries without hold queues.",
    renderScene: (isActive, isDark) => (
      <HandlesCallsScene isActive={isActive} isDark={isDark} />
    ),
    metric: "24/7 Instant Answer",
    docHref: "/docs#handles-calls",
  },
  {
    eyebrow: "CALENDAR SYNC",
    label: "Books Appointments",
    description:
      "Schedules, reschedules, and confirms slots directly against live availability while keeping calendars in sync.",
    renderScene: (isActive, isDark) => (
      <BooksAppointmentsScene isActive={isActive} isDark={isDark} />
    ),
    metric: "Zero Double-Bookings",
    docHref: "/docs#books-appointments",
  },
  {
    eyebrow: "LEAD TRIAGE",
    label: "Qualifies Leads",
    description:
      "Understands urgency, filters high-intent prospects, and routes structured lead profiles straight into your pipeline.",
    renderScene: (isActive, isDark) => (
      <QualifiesLeadsScene isActive={isActive} isDark={isDark} />
    ),
    metric: "Auto-Scored Intent",
    docHref: "/docs#qualifies-leads",
  },
  {
    eyebrow: "CONTINUITY",
    label: "Automates Follow-ups",
    description:
      "Keeps every open enquiry warm with timely reminders, status checks, and structured handoffs.",
    renderScene: (isActive, isDark) => (
      <AutomatesFollowupsScene isActive={isActive} isDark={isDark} />
    ),
    metric: "Always On Track",
    docHref: "/docs#automates-followups",
  },
  {
    eyebrow: "INTELLIGENCE",
    label: "Provides Insights",
    description:
      "Turns every conversation into actionable analytics, conversion signals, and clear growth opportunities.",
    renderScene: (isActive, isDark) => (
      <ProvidesInsightsScene isActive={isActive} isDark={isDark} />
    ),
    metric: "Live Outcomes",
    docHref: "/docs#provides-insights",
  },
];

export default function MayaAgentShowcase() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="maya-agent-showcase"
      className={`relative w-full py-16 sm:py-24 lg:py-32 overflow-x-clip font-sans transition-colors duration-300 ${isDark
        ? "bg-[#060709] text-white selection:bg-neutral-800"
        : "bg-[#FFFFFF] text-[#0F172A] selection:bg-neutral-200"
        }`}
    >
      <div className="relative max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
        {/* ================================================================= */}
        {/* 1. TOP HERO & FLOATING APP WINDOW (SPLIT 2-COLUMN)               */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] gap-10 lg:gap-10 xl:gap-14 items-center">
          {/* Left Column (Desktop): Scenic Backdrop Canvas + Floating App Window */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.75,
              delay: shouldReduceMotion ? 0 : 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="order-2 lg:order-1 w-full"
          >
            <div
              className={`maya-showcase-backdrop relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border transition-all duration-300 ${isDark
                ? "bg-[#050811] border-white/[0.10] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.92)]"
                : "bg-[#080B14] border-slate-300/80 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.22),0_2px_8px_rgba(15,23,42,0.05)]"
                }`}
            >
              {/* Scenic Night Mountain Lake Background */}
              <Image
                src="/images/agent-showcase-bg.jpg"
                alt=""
                aria-hidden="true"
                fill
                sizes="(max-width: 1023px) 100vw, 760px"
                className="object-cover object-[64%_50%] pointer-events-none select-none"
              />

              {/* Subtle Atmospheric Edge Framing & Vignette */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(4, 7, 15, 0.12) 0%, transparent 20%, transparent 80%, rgba(4, 7, 15, 0.20) 100%), radial-gradient(ellipse 96% 96% at 50% 50%, transparent 68%, rgba(3, 5, 12, 0.28) 100%)",
                }}
              />

              {/* Floating Realistic Web App Window */}
              <div className="relative z-10 w-full">
                <MayaWorkspaceAnimation isDark={isDark} />
              </div>
            </div>
          </motion.div>

          {/* Right Column (Desktop): Hero Typography & CTAs */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="order-1 lg:order-2 flex flex-col justify-center lg:pl-1 xl:pl-2"
          >
            {/* Eyebrow: Minimalist Architectural Light Sweep */}
            <div className="mb-2.5 sm:mb-3">
              <span className="text-[11px] sm:text-[11.5px] lg:text-[12px] font-medium uppercase tracking-[0.22em] inline-block animate-luxury-shimmer select-none">
                MEET MAYA AGENT
              </span>
            </div>

            {/* Headline: Clean, airy editorial typography scaled subtly below Hero */}
            <h2 className="text-[clamp(1.95rem,3.05vw,3.2rem)] font-light tracking-[-0.03em] leading-[1.02]">
              <span
                className={`block transition-colors ${isDark ? "text-white" : "text-[#0B0F17]"
                  }`}
              >
                Your always-on
              </span>
              <span
                className={`block transition-colors ${isDark ? "text-[#586072]" : "text-[#64748B]"
                  }`}
              >
                business agent.
              </span>
            </h2>

            {/* Value Proposition Paragraph */}
            <p
              className={`mt-3 sm:mt-3.5 lg:mt-4 text-[13px] sm:text-[13.5px] lg:text-[14px] leading-[1.6] font-normal max-w-[430px] transition-colors ${isDark ? "text-[#9ca3af]" : "text-[#475569]"
                }`}
            >
              MAYA understands, communicates and takes action across your
              business — handling conversations, creating leads, scheduling
              appointments and keeping follow-ups on track.
            </p>

            {/* CTA: Explore MAYA Agent with Authentic Brand Wordmark Typography */}
            <div className="flex items-center my-5 sm:my-6">
              <Link
                href="/workspace"
                className={`group inline-flex items-center gap-2 px-5 py-2 sm:px-5.5 sm:py-2.5 rounded-full font-medium text-[12.5px] active:scale-[0.98] transition-all duration-300 shadow-sm ${isDark
                    ? "bg-white text-black hover:bg-neutral-100"
                    : "bg-[#0B0F17] text-white hover:bg-[#1E293B]"
                  }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>Explore</span>
                  <MayaWordmark className="h-2.5 sm:h-[11px] w-auto text-current" />
                  <span>Agent</span>
                </span>
                <span className="text-[12.5px] leading-none transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* ================================================================= */}
        {/* 2. MIDDLE ROW - "WHAT MAYA HANDLES FOR YOU"                       */}
        {/* ================================================================= */}
        <div
          id="outcomes"
          className={`mt-20 sm:mt-24 lg:mt-28 pt-12 sm:pt-16 border-t scroll-mt-24 ${
            isDark ? "border-white/[0.08]" : "border-[#E2E8F0]"
          }`}
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12"
          >
            <div className="max-w-2xl">
              <div className="mb-2.5 sm:mb-3">
                <span className="text-[11px] sm:text-[11.5px] lg:text-[12px] font-medium uppercase tracking-[0.22em] inline-block animate-luxury-shimmer select-none">
                  WHAT MAYA HANDLES FOR YOU
                </span>
              </div>
              <h3
                className={`text-[clamp(1.95rem,3.05vw,3.2rem)] font-light tracking-[-0.03em] leading-[1.02] ${
                  isDark ? "text-white" : "text-[#0B0F17]"
                }`}
              >
                <span className="block">Conversations into</span>
                <span className={`block ${isDark ? "text-[#7B8498]" : "text-[#64748B]"}`}>
                  real business outcomes.
                </span>
              </h3>
            </div>

            <p
              className={`text-[13px] sm:text-[13.5px] lg:text-[14px] leading-[1.6] max-w-[380px] font-normal ${
                isDark ? "text-[#9ca3af]" : "text-[#475569]"
              }`}
            >
              Every call, booking, and follow-up flows through one coherent
              workflow—designed to capture revenue around the clock.
            </p>
          </motion.div>

          {/* Interactive Accordion Gallery (smooth hover on desktop, swipeable on mobile) */}
          <AccordionGallery
            items={ACCORDION_ITEMS}
            defaultIndex={2}
            expandRatio={0.52}
            trigger="hover"
            height={440}
            gap={12}
            radius={18}
            grayscale={true}
            showLabels={true}
            isDark={isDark}
          />
        </div>
      </div>
    </section>
  );
}
