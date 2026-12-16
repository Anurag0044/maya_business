"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Home,
  Users,
  Calendar,
  Phone,
  CheckCircle2,
  Contact,
  Box,
  TrendingUp,
  Wrench,
  Settings,
  HelpCircle,
  Search,
  Bell,
  Clock,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { usePageLoad } from "@/context/PageLoadContext";
import MayaWordmark from "./MayaWordmark";

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

type ReplicaTab = "home" | "leads" | "appointments" | "calls";

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  interactive?: boolean;
}

const SIDEBAR_NAV: NavItem[] = [
  { id: "home", label: "Dashboard", icon: Home, interactive: true },
  { id: "leads", label: "Leads", icon: Users, badge: "12", interactive: true },
  { id: "appointments", label: "Appointments", icon: Calendar, interactive: true },
  { id: "calls", label: "Calls", icon: Phone, badge: "18", interactive: true },
  { id: "follow-ups", label: "Follow-ups", icon: CheckCircle2, badge: "24" },
  { id: "contacts", label: "Contacts", icon: Contact },
  { id: "knowledge", label: "Knowledge Base", icon: Box },
  { id: "analytics", label: "Analytics", icon: TrendingUp },
  { id: "tools", label: "Tools", icon: Wrench },
];

interface MetricItem {
  id: string;
  label: string;
  value: number;
  changePct: number;
  isPositive: boolean;
  strokeDark: string;
  strokeLight: string;
  sparklineD: string;
  icon: React.ComponentType<{ className?: string }>;
}

const KPI_CARDS: MetricItem[] = [
  {
    id: "new-leads",
    label: "NEW LEADS",
    value: 12,
    changePct: 20,
    isPositive: true,
    strokeDark: "#38bdf8",
    strokeLight: "#0284c7",
    sparklineD: "M 0 24 C 25 26, 45 18, 70 16 C 95 14, 105 8, 120 5",
    icon: Users,
  },
  {
    id: "appointments",
    label: "APPOINTMENTS",
    value: 8,
    changePct: 12,
    isPositive: true,
    strokeDark: "#c084fc",
    strokeLight: "#7c3aed",
    sparklineD: "M 0 23 C 25 25, 45 16, 70 17 C 95 18, 105 10, 120 6",
    icon: Calendar,
  },
  {
    id: "calls-handled",
    label: "CALLS HANDLED",
    value: 24,
    changePct: 33,
    isPositive: true,
    strokeDark: "#fbbf24",
    strokeLight: "#d97706",
    sparklineD: "M 0 26 C 25 27, 45 18, 65 13 C 85 8, 105 6, 120 4",
    icon: Phone,
  },
  {
    id: "follow-ups",
    label: "FOLLOW-UPS",
    value: 6,
    changePct: 14,
    isPositive: false,
    strokeDark: "#fb7185",
    strokeLight: "#e11d48",
    sparklineD: "M 0 6 C 25 5, 45 14, 65 18 C 85 22, 105 24, 120 25",
    icon: CheckCircle2,
  },
];

interface LeadSourceSlice {
  name: string;
  pct: number;
  count: number;
  fromDark: string;
  toDark: string;
  fromLight: string;
  toLight: string;
}

const LEAD_SLICES: LeadSourceSlice[] = [
  {
    name: "Website",
    pct: 36,
    count: 17,
    fromDark: "#38bdf8",
    toDark: "#1e3a8a",
    fromLight: "#60a5fa",
    toLight: "#1e40af",
  },
  {
    name: "WhatsApp",
    pct: 24,
    count: 12,
    fromDark: "#34d399",
    toDark: "#064e3b",
    fromLight: "#34d399",
    toLight: "#065f46",
  },
  {
    name: "Phone",
    pct: 20,
    count: 10,
    fromDark: "#c084fc",
    toDark: "#4c1d95",
    fromLight: "#c084fc",
    toLight: "#5b21b6",
  },
  {
    name: "Walk-in",
    pct: 12,
    count: 6,
    fromDark: "#fde68a",
    toDark: "#78350f",
    fromLight: "#fbbf24",
    toLight: "#92400e",
  },
  {
    name: "Other",
    pct: 8,
    count: 3,
    fromDark: "#e2e8f0",
    toDark: "#334155",
    fromLight: "#cbd5e1",
    toLight: "#334155",
  },
];

interface TrendPoint {
  day: string;
  value: number;
  x: number;
  y: number;
}

const TREND_POINTS: TrendPoint[] = [
  { day: "Mon", value: 2, x: 25, y: 85 },
  { day: "Tue", value: 5, x: 75, y: 70 },
  { day: "Wed", value: 7.5, x: 130, y: 56 },
  { day: "Thu", value: 9.5, x: 185, y: 45 },
  { day: "Fri", value: 12, x: 245, y: 28 },
  { day: "Sat", value: 11, x: 305, y: 35 },
  { day: "Sun", value: 8, x: 365, y: 52 },
];

const SAMPLE_LEADS = [
  { name: "Priya Mehta", source: "Website", intent: "High Intent", time: "12m ago" },
  { name: "Arjun Kapoor", source: "Phone", intent: "Qualified", time: "28m ago" },
  { name: "Neha Sharma", source: "WhatsApp", intent: "Booked", time: "1h ago" },
  { name: "Rohan Verma", source: "Website", intent: "High Intent", time: "2h ago" },
];

const SAMPLE_APPOINTMENTS = [
  { time: "10:30 AM", client: "Priya Mehta", type: "Consultation", status: "Confirmed" },
  { time: "01:30 PM", client: "Vikram Desai", type: "Onboarding", status: "Confirmed" },
  { time: "03:45 PM", client: "Ananya Iyer", type: "Follow-up", status: "Scheduled" },
  { time: "05:00 PM", client: "Karan Malhotra", type: "Demo Call", status: "Confirmed" },
];

const SAMPLE_CALLS = [
  { caller: "+91 98201 ••••4", topic: "Admission briefing enquiry", duration: "2m 14s", outcome: "Booked slot" },
  { caller: "+91 99104 ••••8", topic: "Pricing & team seats", duration: "1m 48s", outcome: "Qualified lead" },
  { caller: "+91 97650 ••••2", topic: "Reschedule tomorrow 4 PM", duration: "0m 56s", outcome: "Calendar synced" },
  { caller: "+91 98112 ••••9", topic: "Product availability check", duration: "1m 32s", outcome: "Resolved" },
];

function ReplicaBrandEmblem({
  isDark,
  uid,
}: {
  isDark: boolean;
  uid: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 select-none shrink-0">
      <svg
        viewBox="25 80 460 350"
        className="h-4.5 w-auto"
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ws-blade-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? "#808EA3" : "#64748B"} />
            <stop offset="50%" stopColor={isDark ? "#E2E8F0" : "#334155"} />
            <stop offset="100%" stopColor={isDark ? "#FFFFFF" : "#0F172A"} />
          </linearGradient>
          <linearGradient id={`ws-chev-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? "#64748B" : "#475569"} />
            <stop offset="100%" stopColor={isDark ? "#FFFFFF" : "#0F172A"} />
          </linearGradient>
        </defs>
        <path
          d="M 29 427 L 144 373 L 361 85 Q 215 245 29 427 Z"
          fill={`url(#ws-blade-${uid})`}
        />
        <path
          d="M 184 388 L 328 214 L 482 420 L 328 259 Z"
          fill={`url(#ws-chev-${uid})`}
        />
      </svg>
      <span
        aria-hidden="true"
        className={`h-3.5 w-px ${isDark ? "bg-white/15" : "bg-slate-300"}`}
      />
      <MayaWordmark
        className={`h-2.5 w-auto ${isDark ? "text-white" : "text-[#0B0F17]"}`}
      />
    </div>
  );
}

function ReplicaCounter({
  value,
  active,
  delay = 0,
  reduceMotion = false,
}: {
  value: number;
  active: boolean;
  delay?: number;
  reduceMotion?: boolean;
}) {
  const [count, setCount] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (!active) return;
    if (reduceMotion) {
      setCount(value);
      return;
    }

    let startTs: number | null = null;
    let rafId = 0;
    const durationMs = 750;
    const delayMs = delay * 1000;

    const timer = window.setTimeout(() => {
      const step = (ts: number) => {
        if (startTs === null) startTs = ts;
        const progress = Math.min((ts - startTs) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        setCount(Math.round(eased * value));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setCount(value);
        }
      };
      rafId = window.requestAnimationFrame(step);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, active, delay, reduceMotion]);

  return <span className="tabular-nums">{count}</span>;
}

export default function WorkspaceShowcase() {
  const { theme } = useTheme();
  const { isPageReady } = usePageLoad();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  const sectionRef = useRef<HTMLElement>(null);
  const headerTriggerRef = useRef<HTMLDivElement>(null);
  const frameTriggerRef = useRef<HTMLDivElement>(null);

  const headerInView = useInView(headerTriggerRef, { once: true, amount: 0.2 });
  const frameInView = useInView(frameTriggerRef, { once: true, amount: 0.08 });

  const headerRevealed = Boolean(shouldReduceMotion) || (headerInView && isPageReady);
  const hasRevealed = Boolean(shouldReduceMotion) || (frameInView && isPageReady);

  // Subtle scroll-linked optical depth settle & ambient glow as user scrolls down
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.45,
  });
  const scrollFrameY = useTransform(smoothScroll, [0, 0.36], [24, 0]);
  const scrollFrameScale = useTransform(smoothScroll, [0, 0.36], [0.978, 1]);
  const haloOpacity = useTransform(
    smoothScroll,
    [0.04, 0.36, 0.72, 0.96],
    [0.22, 0.65, 0.68, 0.25]
  );
  const haloY = useTransform(smoothScroll, [0, 1], [16, -16]);

  const [activeTab, setActiveTab] = useState<ReplicaTab>("home");
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [selectedSlice, setSelectedSlice] = useState<string | null>(null);
  const [activePoint, setActivePoint] = useState<TrendPoint>(TREND_POINTS[4]);

  // Donut geometry matching WorkspaceLeadSourceChart (rounded for SSR/client determinism)
  const radius = 64;
  const strokeWidth = 12.5;
  const circumference = Number((2 * Math.PI * radius).toFixed(3));
  const capGap = strokeWidth + 3.5;

  let cumulativePct = 0;
  const segments = LEAD_SLICES.map((slice) => {
    const startPct = cumulativePct;
    const endPct = cumulativePct + slice.pct;
    const midAngleDeg = Number(((((startPct + endPct) / 2) / 100) * 360).toFixed(3));
    const dashLength = Number(Math.max(0, (slice.pct / 100) * circumference - capGap).toFixed(3));
    const dashOffset = Number((-(cumulativePct / 100) * circumference - strokeWidth / 2).toFixed(3));
    cumulativePct += slice.pct;
    return { ...slice, dashLength, dashOffset, midAngleDeg };
  });

  const activeSliceName = hoveredSlice || selectedSlice;
  const activeSlice = LEAD_SLICES.find((s) => s.name === activeSliceName);
  const totalLeads = LEAD_SLICES.reduce((sum, s) => sum + s.count, 0);

  const linePath =
    "M 25 85 C 50 80, 55 72, 75 70 C 105 66, 110 59, 130 56 C 160 52, 165 47, 185 45 C 215 42, 225 28, 245 28 C 275 28, 285 33, 305 35 C 335 38, 345 49, 365 52";
  const areaPath = `${linePath} L 365 105 L 25 105 Z`;

  return (
    <section
      ref={sectionRef}
      id="workspace-showcase"
      aria-label="MAYA Business Workspace preview"
      className={`relative w-full py-20 sm:py-28 lg:py-32 overflow-x-clip font-sans transition-colors duration-300 ${
        isDark
          ? "bg-[#060709] text-white selection:bg-neutral-800"
          : "bg-[#FFFFFF] text-[#0F172A] selection:bg-neutral-200"
      }`}
    >
      {/* Top architectural hairline separator */}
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

      <div className="relative max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
        {/* ================================================================= */}
        {/* 1. EDITORIAL HEADER                                               */}
        {/* ================================================================= */}
        <div ref={headerTriggerRef}>
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={
              headerRevealed
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 18 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.72,
              ease: EASE_EXPO,
            }}
            className="max-w-2xl mx-auto text-center flex flex-col items-center mb-12 sm:mb-16"
          >
          <div className="mb-3.5">
            <span className="text-[12px] sm:text-[12.5px] lg:text-[13px] font-medium uppercase tracking-[0.22em] inline-block animate-luxury-shimmer select-none">
              THE WORKSPACE
            </span>
          </div>

          <h2
            className={`text-[clamp(2.25rem,3.8vw,3.75rem)] font-light tracking-[-0.03em] leading-[1.03] ${
              isDark ? "text-white" : "text-[#0B0F17]"
            }`}
          >
            <span className="block">One calm command center.</span>
            <span
              className={`block ${
                isDark ? "text-[#586072]" : "text-[#64748B]"
              }`}
            >
              Built for total clarity.
            </span>
          </h2>

          <p
            className={`mt-4.5 text-[15.5px] sm:text-[17px] leading-[1.6] font-normal max-w-[560px] ${
              isDark ? "text-[#9ca3af]" : "text-[#475569]"
            }`}
          >
            Monitor live calls, qualified leads, and confirmed bookings in one
            quiet interface — with MAYA Agent a single click away.
          </p>
          </motion.div>
        </div>

        {/* ================================================================= */}
        {/* 2. ARCHITECTURAL WORKSPACE REPLICA CHASSIS + SCENIC BACKDROP      */}
        {/* ================================================================= */}
        <div ref={frameTriggerRef} className="relative max-w-[1280px] mx-auto">
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: scrollFrameY, scale: scrollFrameScale }
            }
          >
            <motion.div
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, y: 24, scale: 0.986 }
              }
              animate={
                hasRevealed
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 24, scale: 0.986 }
              }
              transition={{
                duration: shouldReduceMotion ? 0 : 0.82,
                ease: EASE_EXPO,
              }}
              className="relative"
            >
              {/* Ambient optical halo behind scenic canvas */}
              <motion.div
                aria-hidden="true"
                className="absolute -inset-x-8 -top-10 bottom-12 pointer-events-none blur-3xl"
                style={{
                  opacity: shouldReduceMotion ? 0.55 : haloOpacity,
                  y: shouldReduceMotion ? 0 : haloY,
                  background: isDark
                    ? "radial-gradient(ellipse 65% 50% at 50% 35%, rgba(56, 189, 248, 0.08), rgba(148, 163, 184, 0.04) 55%, transparent 80%)"
                    : "radial-gradient(ellipse 65% 50% at 50% 35%, rgba(15, 23, 42, 0.06), transparent 78%)",
                }}
              />

              {/* Scenic Backdrop Mask Canvas */}
              <div
                className={`relative w-full rounded-[22px] sm:rounded-[30px] overflow-hidden border p-4 sm:p-8 lg:p-11 xl:p-14 transition-colors duration-300 ${
                  isDark
                    ? "bg-[#050811] border-white/[0.11] shadow-[0_36px_110px_-24px_rgba(0,0,0,0.95)]"
                    : "bg-[#080B14] border-slate-300/80 shadow-[0_32px_90px_-20px_rgba(15,23,42,0.20),0_4px_16px_rgba(15,23,42,0.06)]"
                }`}
              >
                <Image
                  src="/images/workspace-showcase-bg.jpg"
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover object-center pointer-events-none select-none"
                />

                {/* Subtle Atmospheric Edge Framing & Specular Rim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(4, 7, 15, 0.14) 0%, transparent 22%, transparent 78%, rgba(4, 7, 15, 0.24) 100%), radial-gradient(ellipse 95% 95% at 50% 50%, transparent 64%, rgba(3, 5, 12, 0.30) 100%)",
                    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.10)",
                  }}
                />

                {/* Floating Outer Window Frame */}
                <div
                  className={`@container/replica relative z-10 w-full rounded-2xl sm:rounded-3xl border overflow-hidden transition-colors duration-300 select-none ${
                    isDark
                      ? "bg-[#060709] border-white/[0.13] shadow-[0_36px_110px_-20px_rgba(0,0,0,0.94),inset_0_1px_0_rgba(255,255,255,0.10)]"
                      : "bg-white border-white/85 shadow-[0_32px_90px_-18px_rgba(2,6,23,0.72),0_12px_32px_-8px_rgba(2,6,23,0.42),inset_0_1px_0_rgba(255,255,255,0.95)]"
                  }`}
                >
                {/* Specular top-edge hairline reveal */}
                <motion.div
                  aria-hidden="true"
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, scaleX: 0.35 }
                  }
                  animate={
                    hasRevealed
                      ? {
                          opacity: shouldReduceMotion ? 0.35 : [0, 0.85, 0.35],
                          scaleX: 1,
                        }
                      : { opacity: 0, scaleX: 0.35 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 1.0,
                    delay: shouldReduceMotion ? 0 : 0.08,
                    ease: EASE_EXPO,
                  }}
                  className="pointer-events-none absolute top-0 inset-x-10 h-px origin-center z-20"
                  style={{
                    background: isDark
                      ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)"
                      : "linear-gradient(90deg, transparent, rgba(15,23,42,0.18), transparent)",
                  }}
                />

                {/* Minimalist macOS Window Titlebar */}
                <div
                  className={`px-4 sm:px-5 py-2.5 sm:py-3 border-b flex items-center justify-between ${
                    isDark
                      ? "bg-[#0A0C11] border-white/[0.07]"
                      : "bg-[#F8FAFC] border-slate-200/80"
                  }`}
                >
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full inline-block bg-[#FF5F56] border border-[#E0443E]/60 shadow-[0_0_6px_rgba(255,95,86,0.3)]" />
                    <span className="w-2.5 h-2.5 rounded-full inline-block bg-[#FFBD2E] border border-[#DEA123]/60 shadow-[0_0_6px_rgba(255,189,46,0.3)]" />
                    <span className="w-2.5 h-2.5 rounded-full inline-block bg-[#27C93F] border border-[#1AAB29]/60 shadow-[0_0_6px_rgba(39,201,63,0.3)]" />
                  </div>
                </div>

                {/* =============================================================== */}
                {/* REPLICA WORKSPACE HEADER                                        */}
                {/* =============================================================== */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={hasRevealed ? { opacity: 1 } : { opacity: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.48,
                    delay: shouldReduceMotion ? 0 : 0.08,
                    ease: EASE_EXPO,
                  }}
                  className={`h-14 sm:h-15 px-4 sm:px-6 flex items-center justify-between border-b ${
                    isDark
                      ? "bg-[#060709]/90 border-white/[0.08]"
                      : "bg-white border-[#E2E8F0]"
                  }`}
                >
              <ReplicaBrandEmblem isDark={isDark} uid={uid} />

              {/* Center Search Pill (Visual Replica) */}
              <div className="hidden md:flex flex-1 max-w-md mx-6">
                <div
                  className={`w-full h-9 px-4 rounded-full border flex items-center gap-2.5 text-[13px] ${
                    isDark
                      ? "bg-[#0b0e16]/80 border-white/[0.08] text-[#7C8494]"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]"
                  }`}
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    Search leads, appointments, calls...
                  </span>
                </div>
              </div>

              {/* Right Utilities */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <div
                  aria-hidden="true"
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center ${
                    isDark ? "text-[#8a929f]" : "text-[#64748B]"
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span
                    className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 ring-2 ${
                      isDark ? "ring-[#060709]" : "ring-white"
                    }`}
                  />
                </div>

                {/* Copilot Side-Rail Icon (Static) */}
                <div
                  aria-hidden="true"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                    isDark
                      ? "bg-white/[0.04] border-white/[0.08] text-[#8a929f]"
                      : "bg-slate-100/90 border-[#E2E8F0] text-[#64748B]"
                  }`}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12.5 1H3.5C2.122 1 1 2.122 1 3.5V12.5C1 13.879 2.122 15 3.5 15H12.5C13.878 15 15 13.879 15 12.5V3.5C15 2.122 13.878 1 12.5 1ZM2 12.5V3.5C2 2.673 2.673 2 3.5 2H9V14H3.5C2.673 14 2 13.327 2 12.5ZM14 12.5C14 13.327 13.327 14 12.5 14H10V2H12.5C13.327 2 14 2.673 14 3.5V12.5Z" />
                  </svg>
                </div>

                {/* User Avatar */}
                <div
                  className={`flex items-center gap-2.5 pl-3 border-l ${
                    isDark ? "border-white/[0.08]" : "border-[#E2E8F0]"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-semibold border ${
                      isDark
                        ? "bg-white text-black border-white"
                        : "bg-[#0B0F17] text-white border-[#0B0F17]"
                    }`}
                  >
                    U
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span
                      className={`text-[13px] font-medium leading-tight ${
                        isDark ? "text-white" : "text-[#0B0F17]"
                      }`}
                    >
                      User
                    </span>
                    <span
                      className={`text-[11px] leading-tight ${
                        isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                      }`}
                    >
                      Front Desk Manager
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* =============================================================== */}
            {/* REPLICA BODY (SIDEBAR + MAIN STAGE)                             */}
            {/* =============================================================== */}
            <div className="flex flex-col @[780px]/replica:flex-row min-h-[580px] @[1000px]/replica:h-[650px]">
              {/* Mobile / Compact Tab Bar (< 780px) */}
              <div
                className={`flex @[780px]/replica:hidden items-center gap-1.5 px-3.5 py-2.5 border-b overflow-x-auto no-scrollbar ${
                  isDark
                    ? "bg-[#060709] border-white/[0.07]"
                    : "bg-[#F8FAFC] border-slate-200/80"
                }`}
              >
                {SIDEBAR_NAV.filter((n) => n.interactive).map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id as ReplicaTab)}
                      className={`px-3.5 py-1.5 rounded-lg text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? isDark
                            ? "bg-white text-[#0B0F17] font-medium"
                            : "bg-[#0F172A] text-white font-medium"
                          : isDark
                            ? "text-[#8a929f] hover:text-white"
                            : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Left Sidebar (>= 780px) */}
              <motion.aside
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={hasRevealed ? { opacity: 1 } : { opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.48,
                  delay: shouldReduceMotion ? 0 : 0.08,
                  ease: EASE_EXPO,
                }}
                className={`hidden @[780px]/replica:flex w-56 shrink-0 flex-col justify-between border-r px-3.5 py-4 ${
                  isDark
                    ? "bg-[#060709] border-white/[0.07] text-[#8a929f]"
                    : "bg-white border-slate-200/80 text-[#475569]"
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  {SIDEBAR_NAV.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    const isClickable = Boolean(item.interactive);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!isClickable}
                        onClick={() => {
                          if (isClickable) setActiveTab(item.id as ReplicaTab);
                        }}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] tracking-[-0.01em] transition-all duration-150 ${
                          isClickable ? "cursor-pointer" : "cursor-default opacity-80"
                        } ${
                          isActive
                            ? isDark
                              ? "bg-white text-[#0B0F17] font-medium shadow-xs"
                              : "bg-[#0F172A] text-white font-medium shadow-xs"
                            : isClickable
                              ? isDark
                                ? "text-[#8a929f] hover:text-white hover:bg-white/[0.04]"
                                : "text-[#475569] hover:text-[#0F172A] hover:bg-slate-100/70"
                              : isDark
                                ? "text-[#717682]"
                                : "text-[#64748B]"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 stroke-[1.7]" />
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`ml-auto px-2 py-0.5 rounded-full text-[11px] font-semibold leading-none ${
                              isActive
                                ? isDark
                                  ? "bg-[#0B0F17] text-white"
                                  : "bg-blue-600 text-white"
                                : isDark
                                  ? "bg-white/[0.08] text-white/80"
                                  : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* MEET MAYA AGENT Mini Card matching WorkspaceSidebar */}
                <div
                  className={`relative rounded-2xl p-3.5 border overflow-hidden my-2 ${
                    isDark
                      ? "bg-gradient-to-b from-[#111724]/95 via-[#0c101a]/95 to-[#080b12]/98 border-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                      : "bg-gradient-to-b from-white via-white to-[#F8FAFC] border-slate-200/90 text-[#0B0F17] shadow-2xs"
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] inline-block animate-luxury-shimmer">
                    MEET MAYA AGENT
                  </span>
                  <p className="mt-1.5 text-[14px] font-light tracking-[-0.02em] leading-snug">
                    Your AI front desk,{" "}
                    <span className={isDark ? "text-[#8e98ab]" : "text-[#64748B]"}>
                      always on.
                    </span>
                  </p>
                  <div
                    className={`mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium ${
                      isDark
                        ? "bg-white text-[#0B0F17]"
                        : "bg-[#0B0F17] text-white"
                    }`}
                  >
                    <span>Talk to MAYA</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </div>
                </div>

                {/* Bottom Settings / Help */}
                <div
                  className={`pt-2.5 border-t flex flex-col gap-0.5 text-[13px] ${
                    isDark ? "border-white/[0.07]" : "border-slate-200/80"
                  }`}
                >
                  <div className="flex items-center gap-3 px-3 py-1.5 opacity-75">
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-1.5 opacity-75">
                    <HelpCircle className="w-4 h-4" />
                    <span>Help</span>
                  </div>
                </div>
              </motion.aside>

              {/* Center Main Stage */}
              <div className="flex-1 min-w-0 p-4 sm:p-5 flex flex-col justify-between gap-3.5 overflow-hidden">
                <AnimatePresence mode="wait">
                  {activeTab === "home" && (
                    <motion.div
                      key="replica-home"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 min-w-0 flex flex-col justify-between gap-3.5"
                    >
                      {/* Greeting Row */}
                      <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={
                          hasRevealed
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: 8 }
                        }
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.52,
                          delay: shouldReduceMotion ? 0 : 0.1,
                          ease: EASE_EXPO,
                        }}
                        className="flex items-center justify-between gap-3 shrink-0"
                      >
                        <div>
                          <h3
                            className={`text-[24px] sm:text-[28px] font-light tracking-[-0.03em] leading-tight ${
                              isDark ? "text-white" : "text-[#0B0F17]"
                            }`}
                          >
                            Good afternoon.
                          </h3>
                          <p
                            className={`text-[13.5px] sm:text-[14.5px] mt-0.5 ${
                              isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                            }`}
                          >
                            Here&apos;s what&apos;s happening with your workspace today.
                          </p>
                        </div>

                        <div className="hidden sm:flex items-center gap-2 shrink-0">
                          <div
                            className={`h-9 w-9 rounded-full border flex items-center justify-center ${
                              isDark
                                ? "bg-white/[0.04] border-white/[0.08] text-neutral-300"
                                : "bg-white border-slate-200 text-slate-600"
                            }`}
                          >
                            <Clock className="w-4 h-4 stroke-[1.7]" />
                          </div>
                          <div
                            className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-[12.5px] ${
                              isDark
                                ? "bg-white/[0.04] border-white/[0.08] text-neutral-300"
                                : "bg-white border-slate-200 text-slate-700"
                            }`}
                          >
                            <Calendar className="w-3.5 h-3.5 opacity-75" />
                            <span>Today</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* 4 KPI Top Cards */}
                      <div className="grid grid-cols-2 @[640px]/replica:grid-cols-4 gap-3 shrink-0">
                        {KPI_CARDS.map((card, idx) => {
                          const Icon = card.icon;
                          const strokeColor = isDark
                            ? card.strokeDark
                            : card.strokeLight;

                          return (
                            <motion.div
                              key={card.id}
                              initial={
                                shouldReduceMotion
                                  ? false
                                  : { opacity: 0, y: 12, scale: 0.985 }
                              }
                              animate={
                                hasRevealed
                                  ? { opacity: 1, y: 0, scale: 1 }
                                  : { opacity: 0, y: 12, scale: 0.985 }
                              }
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.54,
                                delay: shouldReduceMotion ? 0 : 0.14 + idx * 0.05,
                                ease: EASE_EXPO,
                              }}
                              className={`relative p-3.5 rounded-2xl border flex flex-col justify-between overflow-hidden transition-colors duration-200 ${
                                isDark
                                  ? "bg-gradient-to-b from-[#111724]/95 via-[#0c101a]/95 to-[#080b12]/98 border-white/[0.09] hover:border-white/[0.15] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                                  : "bg-gradient-to-b from-white via-white to-[#F8FAFC] border-slate-200/90 hover:border-slate-300/90 shadow-2xs"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-[10.5px] font-medium uppercase tracking-[0.14em] truncate ${
                                    isDark ? "text-[#8e95a5]" : "text-slate-500"
                                  }`}
                                >
                                  {card.label}
                                </span>
                                <Icon
                                  className={`w-4 h-4 shrink-0 stroke-[1.4] ${
                                    isDark ? "text-[#717682]" : "text-slate-400"
                                  }`}
                                />
                              </div>

                              <div className="my-2 flex items-baseline justify-between gap-2">
                                <span
                                  className={`text-[32px] sm:text-[36px] font-light tracking-[-0.03em] leading-none ${
                                    isDark ? "text-white" : "text-[#0B0F17]"
                                  }`}
                                >
                                  <ReplicaCounter
                                    value={card.value}
                                    active={hasRevealed}
                                    delay={0.18 + idx * 0.05}
                                    reduceMotion={Boolean(shouldReduceMotion)}
                                  />
                                </span>

                                <svg
                                  viewBox="0 0 120 32"
                                  className="w-14 sm:w-16 h-6 overflow-visible shrink-0 opacity-80"
                                  fill="none"
                                  aria-hidden="true"
                                >
                                  <defs>
                                    <linearGradient
                                      id={`ws-spark-${uid}-${card.id}`}
                                      x1="0"
                                      y1="0"
                                      x2="0"
                                      y2="1"
                                    >
                                      <stop
                                        offset="0%"
                                        stopColor={strokeColor}
                                        stopOpacity={isDark ? "0.2" : "0.14"}
                                      />
                                      <stop
                                        offset="100%"
                                        stopColor={strokeColor}
                                        stopOpacity="0"
                                      />
                                    </linearGradient>
                                  </defs>
                                  <motion.path
                                    d={`${card.sparklineD} L 120 32 L 0 32 Z`}
                                    fill={`url(#ws-spark-${uid}-${card.id})`}
                                    initial={
                                      shouldReduceMotion
                                        ? { opacity: 1 }
                                        : { opacity: 0 }
                                    }
                                    animate={{ opacity: hasRevealed ? 1 : 0 }}
                                    transition={{
                                      duration: shouldReduceMotion ? 0 : 0.45,
                                      delay: shouldReduceMotion ? 0 : 0.34 + idx * 0.05,
                                      ease: EASE_EXPO,
                                    }}
                                  />
                                  <motion.path
                                    d={card.sparklineD}
                                    stroke={strokeColor}
                                    strokeWidth="1.4"
                                    strokeLinecap="round"
                                    initial={
                                      shouldReduceMotion
                                        ? { pathLength: 1 }
                                        : { pathLength: 0 }
                                    }
                                    animate={
                                      hasRevealed ? { pathLength: 1 } : { pathLength: 0 }
                                    }
                                    transition={{
                                      duration: shouldReduceMotion ? 0 : 0.8,
                                      delay: shouldReduceMotion ? 0 : 0.2 + idx * 0.05,
                                      ease: EASE_EXPO,
                                    }}
                                  />
                                </svg>
                              </div>

                              <div className="flex items-center gap-1.5 text-[12px] tracking-tight truncate">
                                <span
                                  className={`font-medium shrink-0 ${
                                    card.isPositive
                                      ? isDark
                                        ? "text-[#fbbf24]"
                                        : "text-[#d97706]"
                                      : isDark
                                        ? "text-rose-400"
                                        : "text-rose-600"
                                  }`}
                                >
                                  {card.isPositive ? "↑ +" : "↓ -"}
                                  {card.changePct}%
                                </span>
                                <span className={isDark ? "text-white/20" : "text-slate-300"}>
                                  ·
                                </span>
                                <span
                                  className={`truncate ${
                                    isDark ? "text-[#717682]" : "text-slate-500"
                                  }`}
                                >
                                  vs last week
                                </span>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Analytics Row: Lead Source Donut & Appointment Trend Spline */}
                      <div className="grid grid-cols-1 @[700px]/replica:grid-cols-2 gap-3.5 flex-1 min-h-0">
                        {/* Left Chart: Lead Source */}
                        <motion.div
                          initial={
                            shouldReduceMotion
                              ? false
                              : { opacity: 0, y: 14, scale: 0.988 }
                          }
                          animate={
                            hasRevealed
                              ? { opacity: 1, y: 0, scale: 1 }
                              : { opacity: 0, y: 14, scale: 0.988 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.58,
                            delay: shouldReduceMotion ? 0 : 0.24,
                            ease: EASE_EXPO,
                          }}
                          className={`p-4 rounded-2xl border flex flex-col justify-between overflow-hidden ${
                            isDark
                              ? "bg-gradient-to-b from-[#111724]/95 via-[#0c101a]/95 to-[#080b12]/98 border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                              : "bg-gradient-to-b from-white via-white to-[#F8FAFC] border-slate-200/90 shadow-2xs"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h4
                                className={`text-[15.5px] font-medium tracking-tight ${
                                  isDark ? "text-white" : "text-[#0B0F17]"
                                }`}
                              >
                                Lead Source
                              </h4>
                              <p
                                className={`text-[12.5px] mt-0.5 ${
                                  isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                                }`}
                              >
                                Where your leads are coming from
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border ${
                                isDark
                                  ? "bg-white/[0.04] border-white/[0.08] text-white/85"
                                  : "bg-slate-50 border-slate-200 text-slate-700"
                              }`}
                            >
                              <span>Last 7 days</span>
                              <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                            </span>
                          </div>

                          <div className="flex-1 flex flex-col @[380px]/replica:flex-row items-center justify-center gap-4 @[380px]/replica:gap-5 sm:gap-7 py-2">
                            {/* Swiss Horology Donut */}
                            <div className="relative w-36 h-36 sm:w-40 sm:h-40 shrink-0 flex items-center justify-center">
                              <svg viewBox="0 0 170 170" className="w-full h-full overflow-visible">
                                <defs>
                                  {segments.map((s) => (
                                    <linearGradient
                                      key={s.name}
                                      id={`ws-donut-${uid}-${s.name}`}
                                      x1="10%"
                                      y1="50%"
                                      x2="90%"
                                      y2="50%"
                                      gradientTransform={`rotate(${s.midAngleDeg + 90} 0.5 0.5)`}
                                    >
                                      <stop
                                        offset="0%"
                                        stopColor={isDark ? s.fromDark : s.fromLight}
                                      />
                                      <stop
                                        offset="100%"
                                        stopColor={isDark ? s.toDark : s.toLight}
                                      />
                                    </linearGradient>
                                  ))}
                                </defs>

                                {Array.from({ length: 24 }).map((_, i) => {
                                  const angleRad = (i * 15 * Math.PI) / 180;
                                  const isQuad = i % 6 === 0;
                                  const rIn = isQuad ? 74 : 75.5;
                                  const rOut = 79;
                                  const x1 = Number((85 + rIn * Math.sin(angleRad)).toFixed(3));
                                  const y1 = Number((85 - rIn * Math.cos(angleRad)).toFixed(3));
                                  const x2 = Number((85 + rOut * Math.sin(angleRad)).toFixed(3));
                                  const y2 = Number((85 - rOut * Math.cos(angleRad)).toFixed(3));
                                  return (
                                    <line
                                      key={i}
                                      x1={x1}
                                      y1={y1}
                                      x2={x2}
                                      y2={y2}
                                      stroke={
                                        isDark
                                          ? isQuad
                                            ? "rgba(255,255,255,0.2)"
                                            : "rgba(255,255,255,0.06)"
                                          : isQuad
                                            ? "rgba(15,23,42,0.2)"
                                            : "rgba(15,23,42,0.06)"
                                      }
                                      strokeWidth={isQuad ? "1.2" : "0.75"}
                                      strokeLinecap="round"
                                    />
                                  );
                                })}

                                <circle
                                  cx="85"
                                  cy="85"
                                  r={radius}
                                  fill="none"
                                  stroke={
                                    isDark
                                      ? "rgba(255,255,255,0.04)"
                                      : "rgba(15,23,42,0.04)"
                                  }
                                  strokeWidth={strokeWidth}
                                />

                                <g transform="rotate(-90 85 85)">
                                  {segments.map((seg, idx) => {
                                    const isActive = activeSliceName === seg.name;
                                    const dimmed = activeSliceName !== null && !isActive;
                                    return (
                                      <motion.circle
                                        key={seg.name}
                                        cx="85"
                                        cy="85"
                                        r={radius}
                                        fill="none"
                                        stroke={`url(#ws-donut-${uid}-${seg.name})`}
                                        strokeWidth={isActive ? strokeWidth + 2 : strokeWidth}
                                        strokeDasharray={`${seg.dashLength} ${circumference}`}
                                        strokeDashoffset={seg.dashOffset}
                                        strokeLinecap="round"
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`${seg.name}: ${seg.pct}%`}
                                        aria-pressed={selectedSlice === seg.name}
                                        initial={
                                          shouldReduceMotion
                                            ? { strokeDasharray: `${seg.dashLength} ${circumference}` }
                                            : { strokeDasharray: `0 ${circumference}` }
                                        }
                                        animate={{
                                          strokeDasharray: hasRevealed
                                            ? `${seg.dashLength} ${circumference}`
                                            : `0 ${circumference}`,
                                          opacity: dimmed ? 0.25 : 1,
                                        }}
                                        transition={{
                                          strokeDasharray: {
                                            duration: shouldReduceMotion ? 0 : 0.85,
                                            delay: shouldReduceMotion ? 0 : 0.32 + idx * 0.05,
                                            ease: EASE_EXPO,
                                          },
                                          opacity: { duration: 0.2 },
                                        }}
                                        onMouseEnter={() => setHoveredSlice(seg.name)}
                                        onMouseLeave={() => setHoveredSlice(null)}
                                        onFocus={() => setHoveredSlice(seg.name)}
                                        onBlur={() => setHoveredSlice(null)}
                                        onClick={() =>
                                          setSelectedSlice((prev) =>
                                            prev === seg.name ? null : seg.name
                                          )
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            setSelectedSlice((prev) =>
                                              prev === seg.name ? null : seg.name
                                            );
                                          }
                                        }}
                                        className="cursor-pointer outline-none"
                                      />
                                    );
                                  })}
                                </g>
                              </svg>

                              <motion.div
                                initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                                animate={
                                  hasRevealed
                                    ? { opacity: 1, y: 0 }
                                    : { opacity: 0, y: 4 }
                                }
                                transition={{
                                  duration: shouldReduceMotion ? 0 : 0.5,
                                  delay: shouldReduceMotion ? 0 : 0.3,
                                  ease: EASE_EXPO,
                                }}
                                className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none"
                              >
                                <span
                                  className={`text-[28px] sm:text-[30px] font-light tracking-[-0.03em] leading-none tabular-nums ${
                                    isDark ? "text-white" : "text-[#0B0F17]"
                                  }`}
                                >
                                  <span className={activeSlice ? "hidden" : "inline"}>
                                    <ReplicaCounter
                                      value={totalLeads}
                                      active={hasRevealed}
                                      delay={0.3}
                                      reduceMotion={Boolean(shouldReduceMotion)}
                                    />
                                  </span>
                                  {activeSlice && <span>{activeSlice.pct}%</span>}
                                </span>
                                <span
                                  className={`mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] ${
                                    isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                                  }`}
                                >
                                  {activeSlice ? activeSlice.name : "Total Leads"}
                                </span>
                              </motion.div>
                            </div>

                            {/* Interactive Legend */}
                            <div className="flex flex-col gap-1 min-w-[155px]">
                              {LEAD_SLICES.map((slice, idx) => {
                                const isActive = activeSliceName === slice.name;
                                return (
                                  <motion.button
                                    key={slice.name}
                                    type="button"
                                    initial={
                                      shouldReduceMotion ? false : { opacity: 0, x: -6 }
                                    }
                                    animate={
                                      hasRevealed
                                        ? { opacity: 1, x: 0 }
                                        : { opacity: 0, x: -6 }
                                    }
                                    transition={{
                                      duration: shouldReduceMotion ? 0 : 0.42,
                                      delay: shouldReduceMotion ? 0 : 0.34 + idx * 0.04,
                                      ease: EASE_EXPO,
                                    }}
                                    onMouseEnter={() => setHoveredSlice(slice.name)}
                                    onMouseLeave={() => setHoveredSlice(null)}
                                    onClick={() =>
                                      setSelectedSlice((prev) =>
                                        prev === slice.name ? null : slice.name
                                      )
                                    }
                                    className={`flex items-center justify-between gap-2.5 px-2 py-1 rounded-lg text-left transition-colors cursor-pointer ${
                                      isActive
                                        ? isDark
                                          ? "bg-white/[0.08]"
                                          : "bg-slate-100"
                                        : isDark
                                          ? "hover:bg-white/[0.03]"
                                          : "hover:bg-slate-50"
                                    }`}
                                  >
                                    <span className="flex items-center gap-2 min-w-0">
                                      <span
                                        className="w-2 h-1.5 rounded-full shrink-0"
                                        style={{
                                          background: `linear-gradient(90deg, ${
                                            isDark ? slice.fromDark : slice.fromLight
                                          }, ${isDark ? slice.toDark : slice.toLight})`,
                                        }}
                                      />
                                      <span
                                        className={`text-[13px] font-medium truncate ${
                                          isActive
                                            ? isDark
                                              ? "text-white"
                                              : "text-[#0B0F17]"
                                            : isDark
                                              ? "text-[#8e95a5]"
                                              : "text-[#64748B]"
                                        }`}
                                      >
                                        {slice.name}
                                      </span>
                                    </span>
                                    <span
                                      className={`text-[13px] font-medium tabular-nums ${
                                        isActive
                                          ? isDark
                                            ? "text-white"
                                            : "text-[#0B0F17]"
                                          : isDark
                                            ? "text-[#8e95a5]"
                                            : "text-[#64748B]"
                                      }`}
                                    >
                                      {slice.pct}%
                                    </span>
                                  </motion.button>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>

                        {/* Right Chart: Appointment Trend */}
                        <motion.div
                          initial={
                            shouldReduceMotion
                              ? false
                              : { opacity: 0, y: 14, scale: 0.988 }
                          }
                          animate={
                            hasRevealed
                              ? { opacity: 1, y: 0, scale: 1 }
                              : { opacity: 0, y: 14, scale: 0.988 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.58,
                            delay: shouldReduceMotion ? 0 : 0.28,
                            ease: EASE_EXPO,
                          }}
                          className={`p-4 rounded-2xl border flex flex-col justify-between overflow-hidden ${
                            isDark
                              ? "bg-gradient-to-b from-[#111724]/95 via-[#0c101a]/95 to-[#080b12]/98 border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                              : "bg-gradient-to-b from-white via-white to-[#F8FAFC] border-slate-200/90 shadow-2xs"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h4
                                className={`text-[15.5px] font-medium tracking-tight ${
                                  isDark ? "text-white" : "text-[#0B0F17]"
                                }`}
                              >
                                Appointment Trend
                              </h4>
                              <p
                                className={`text-[12.5px] mt-0.5 ${
                                  isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                                }`}
                              >
                                Appointments scheduled this week
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border ${
                                isDark
                                  ? "bg-white/[0.04] border-white/[0.08] text-white/85"
                                  : "bg-slate-50 border-slate-200 text-slate-700"
                              }`}
                            >
                              <span>This Week</span>
                              <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                            </span>
                          </div>

                          <div className="relative w-full h-36 my-auto flex items-center">
                            <div
                              className={`absolute left-0 top-1 bottom-2 w-5 flex flex-col justify-between text-[11px] tabular-nums ${
                                isDark ? "text-[#8E95A5]" : "text-[#64748B]"
                              }`}
                            >
                              <span>15</span>
                              <span>10</span>
                              <span>5</span>
                              <span>0</span>
                            </div>

                            <div className="w-full h-full pl-5 pr-1 relative">
                              <svg
                                viewBox="0 0 390 115"
                                className="w-full h-full overflow-visible"
                                preserveAspectRatio="none"
                              >
                                <defs>
                                  <linearGradient
                                    id={`ws-area-${uid}`}
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                  >
                                    <stop
                                      offset="0%"
                                      stopColor={isDark ? "#FFFFFF" : "#0F172A"}
                                      stopOpacity={isDark ? "0.12" : "0.06"}
                                    />
                                    <stop
                                      offset="100%"
                                      stopColor={isDark ? "#FFFFFF" : "#0F172A"}
                                      stopOpacity="0"
                                    />
                                  </linearGradient>
                                </defs>

                                {[18, 45, 72, 100].map((yVal, i) => (
                                  <line
                                    key={i}
                                    x1="20"
                                    y1={yVal}
                                    x2="375"
                                    y2={yVal}
                                    stroke={
                                      isDark
                                        ? "rgba(255,255,255,0.04)"
                                        : "rgba(0,0,0,0.04)"
                                    }
                                    strokeWidth="0.7"
                                    strokeDasharray="2 3"
                                  />
                                ))}

                                <motion.path
                                  d={areaPath}
                                  fill={`url(#ws-area-${uid})`}
                                  initial={
                                    shouldReduceMotion
                                      ? { opacity: 1 }
                                      : { opacity: 0 }
                                  }
                                  animate={{ opacity: hasRevealed ? 1 : 0 }}
                                  transition={{
                                    duration: shouldReduceMotion ? 0 : 0.55,
                                    delay: shouldReduceMotion ? 0 : 0.52,
                                    ease: EASE_EXPO,
                                  }}
                                />

                                <motion.path
                                  d={linePath}
                                  fill="none"
                                  stroke={isDark ? "#E2E8F0" : "#0F172A"}
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  initial={
                                    shouldReduceMotion
                                      ? { pathLength: 1 }
                                      : { pathLength: 0 }
                                  }
                                  animate={
                                    hasRevealed ? { pathLength: 1 } : { pathLength: 0 }
                                  }
                                  transition={{
                                    duration: shouldReduceMotion ? 0 : 0.95,
                                    delay: shouldReduceMotion ? 0 : 0.36,
                                    ease: EASE_EXPO,
                                  }}
                                />

                                <motion.g
                                  initial={
                                    shouldReduceMotion
                                      ? { opacity: 1 }
                                      : { opacity: 0 }
                                  }
                                  animate={{ opacity: hasRevealed ? 1 : 0 }}
                                  transition={{
                                    duration: shouldReduceMotion ? 0 : 0.42,
                                    delay: shouldReduceMotion ? 0 : 0.72,
                                    ease: EASE_EXPO,
                                  }}
                                >
                                  <line
                                    x1={activePoint.x}
                                    y1={activePoint.y + 6}
                                    x2={activePoint.x}
                                    y2="100"
                                    stroke={
                                      isDark
                                        ? "rgba(255,255,255,0.14)"
                                        : "rgba(15,23,42,0.14)"
                                    }
                                    strokeWidth="0.75"
                                    strokeDasharray="2 2"
                                  />

                                  {TREND_POINTS.map((pt) => {
                                    const isSelected = activePoint.day === pt.day;
                                    return (
                                      <g
                                        key={pt.day}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`${pt.day}: ${pt.value} appointments`}
                                        aria-pressed={isSelected}
                                        className="cursor-pointer outline-none"
                                        onMouseEnter={() => setActivePoint(pt)}
                                        onFocus={() => setActivePoint(pt)}
                                        onClick={() => setActivePoint(pt)}
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            setActivePoint(pt);
                                          }
                                        }}
                                      >
                                        <circle cx={pt.x} cy={pt.y} r="15" fill="transparent" />
                                        {isSelected ? (
                                          <>
                                            <circle
                                              cx={pt.x}
                                              cy={pt.y}
                                              r="6"
                                              fill="none"
                                              stroke={
                                                isDark
                                                  ? "rgba(255,255,255,0.35)"
                                                  : "rgba(15,23,42,0.35)"
                                              }
                                              strokeWidth="0.9"
                                            />
                                            <circle
                                              cx={pt.x}
                                              cy={pt.y}
                                              r="2.5"
                                              fill={isDark ? "#FFFFFF" : "#0B0F17"}
                                            />
                                          </>
                                        ) : (
                                          <circle
                                            cx={pt.x}
                                            cy={pt.y}
                                            r="1.3"
                                            fill={
                                              isDark
                                                ? "rgba(255,255,255,0.22)"
                                                : "rgba(15,23,42,0.22)"
                                            }
                                          />
                                        )}
                                      </g>
                                    );
                                  })}
                                </motion.g>
                              </svg>

                              {/* Tooltip Pill */}
                              <div
                                className="absolute pointer-events-none z-10 transition-[left,top,transform] duration-300 motion-reduce:transition-none ease-out"
                                style={{
                                  left: `${(activePoint.x / 390) * 100}%`,
                                  top: `${(activePoint.y / 115) * 100}%`,
                                  transform:
                                    activePoint.x <= 45
                                      ? "translate(-10%, -125%)"
                                      : activePoint.x >= 340
                                        ? "translate(-90%, -125%)"
                                        : "translate(-50%, -125%)",
                                }}
                              >
                                <motion.div
                                  initial={
                                    shouldReduceMotion
                                      ? false
                                      : { opacity: 0, scale: 0.92 }
                                  }
                                  animate={
                                    hasRevealed
                                      ? { opacity: 1, scale: 1 }
                                      : { opacity: 0, scale: 0.92 }
                                  }
                                  transition={{
                                    duration: shouldReduceMotion ? 0 : 0.42,
                                    delay: shouldReduceMotion ? 0 : 0.72,
                                    ease: EASE_EXPO,
                                  }}
                                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border backdrop-blur-xl text-[12px] whitespace-nowrap ${
                                    isDark
                                      ? "bg-[#0c101a]/95 border-white/[0.12] text-white shadow-lg"
                                      : "bg-white/95 border-slate-200/90 text-[#0F172A] shadow-md"
                                  }`}
                                >
                                  <span className="font-normal tabular-nums">
                                    {activePoint.value}
                                  </span>
                                  <span
                                    className={
                                      isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                                    }
                                  >
                                    appointments
                                  </span>
                                  <span className="opacity-30">·</span>
                                  <span className="font-medium">{activePoint.day}</span>
                                </motion.div>
                              </div>
                            </div>
                          </div>

                          <div
                            className={`flex justify-between pl-6 pr-2 text-[12px] ${
                              isDark ? "text-[#8E95A5]" : "text-[#64748B]"
                            }`}
                          >
                            {TREND_POINTS.map((pt) => (
                              <button
                                key={pt.day}
                                type="button"
                                onClick={() => setActivePoint(pt)}
                                className={`cursor-pointer transition-colors ${
                                  activePoint.day === pt.day
                                    ? isDark
                                      ? "text-white font-medium"
                                      : "text-[#0B0F17] font-semibold"
                                    : isDark
                                      ? "hover:text-white/80"
                                      : "hover:text-slate-900"
                                }`}
                              >
                                {pt.day}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "leads" && (
                    <motion.div
                      key="replica-leads"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 flex flex-col gap-3.5"
                    >
                      <div>
                        <h3
                          className={`text-[24px] sm:text-[26px] font-light tracking-[-0.03em] ${
                            isDark ? "text-white" : "text-[#0B0F17]"
                          }`}
                        >
                          Qualified Leads
                        </h3>
                        <p
                          className={`text-[13.5px] mt-0.5 ${
                            isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                          }`}
                        >
                          Automatically scored and routed from every channel.
                        </p>
                      </div>

                      <div
                        className={`rounded-2xl border divide-y overflow-hidden ${
                          isDark
                            ? "bg-[#0B0E17]/90 border-white/[0.08] divide-white/[0.06]"
                            : "bg-[#F8FAFC] border-slate-200/90 divide-slate-200/70"
                        }`}
                      >
                        {SAMPLE_LEADS.map((lead) => (
                          <div
                            key={lead.name}
                            className="px-4 py-3.5 flex items-center justify-between gap-4 text-[14px]"
                          >
                            <div className="min-w-0">
                              <div
                                className={`font-medium truncate ${
                                  isDark ? "text-white" : "text-[#0B0F17]"
                                }`}
                              >
                                {lead.name}
                              </div>
                              <div
                                className={`text-[12.5px] ${
                                  isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                                }`}
                              >
                                {lead.source} · {lead.time}
                              </div>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-medium border shrink-0 ${
                                isDark
                                  ? "bg-white/[0.06] border-white/[0.10] text-white/90"
                                  : "bg-white border-slate-200 text-[#0B0F17]"
                              }`}
                            >
                              {lead.intent}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "appointments" && (
                    <motion.div
                      key="replica-appointments"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 flex flex-col gap-3.5"
                    >
                      <div>
                        <h3
                          className={`text-[24px] sm:text-[26px] font-light tracking-[-0.03em] ${
                            isDark ? "text-white" : "text-[#0B0F17]"
                          }`}
                        >
                          Today&apos;s Appointments
                        </h3>
                        <p
                          className={`text-[13.5px] mt-0.5 ${
                            isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                          }`}
                        >
                          Synced directly against live availability with zero overlap.
                        </p>
                      </div>

                      <div
                        className={`rounded-2xl border divide-y overflow-hidden ${
                          isDark
                            ? "bg-[#0B0E17]/90 border-white/[0.08] divide-white/[0.06]"
                            : "bg-[#F8FAFC] border-slate-200/90 divide-slate-200/70"
                        }`}
                      >
                        {SAMPLE_APPOINTMENTS.map((appt) => (
                          <div
                            key={appt.client}
                            className="px-4 py-3.5 flex items-center justify-between gap-4 text-[14px]"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <span
                                className={`font-mono text-[12.5px] tabular-nums shrink-0 ${
                                  isDark ? "text-[#9ca3af]" : "text-[#475569]"
                                }`}
                              >
                                {appt.time}
                              </span>
                              <div className="min-w-0">
                                <div
                                  className={`font-medium truncate ${
                                    isDark ? "text-white" : "text-[#0B0F17]"
                                  }`}
                                >
                                  {appt.client}
                                </div>
                                <div
                                  className={`text-[12.5px] ${
                                    isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                                  }`}
                                >
                                  {appt.type}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-medium border shrink-0 ${
                                isDark
                                  ? "bg-white/[0.06] border-white/[0.10] text-white/90"
                                  : "bg-white border-slate-200 text-[#0B0F17]"
                              }`}
                            >
                              {appt.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "calls" && (
                    <motion.div
                      key="replica-calls"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 flex flex-col gap-3.5"
                    >
                      <div>
                        <h3
                          className={`text-[24px] sm:text-[26px] font-light tracking-[-0.03em] ${
                            isDark ? "text-white" : "text-[#0B0F17]"
                          }`}
                        >
                          Handled Calls
                        </h3>
                        <p
                          className={`text-[13.5px] mt-0.5 ${
                            isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                          }`}
                        >
                          Answered instantly across languages with structured summaries.
                        </p>
                      </div>

                      <div
                        className={`rounded-2xl border divide-y overflow-hidden ${
                          isDark
                            ? "bg-[#0B0E17]/90 border-white/[0.08] divide-white/[0.06]"
                            : "bg-[#F8FAFC] border-slate-200/90 divide-slate-200/70"
                        }`}
                      >
                        {SAMPLE_CALLS.map((call) => (
                          <div
                            key={call.caller}
                            className="px-4 py-3.5 flex items-center justify-between gap-4 text-[14px]"
                          >
                            <div className="min-w-0">
                              <div
                                className={`font-medium truncate ${
                                  isDark ? "text-white" : "text-[#0B0F17]"
                                }`}
                              >
                                {call.topic}
                              </div>
                              <div
                                className={`text-[12.5px] font-mono ${
                                  isDark ? "text-[#8e95a5]" : "text-[#64748B]"
                                }`}
                              >
                                {call.caller} · {call.duration}
                              </div>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-medium border shrink-0 ${
                                isDark
                                  ? "bg-white/[0.06] border-white/[0.10] text-white/90"
                                  : "bg-white border-slate-200 text-[#0B0F17]"
                              }`}
                            >
                              {call.outcome}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
  </div>
</section>
  );
}
