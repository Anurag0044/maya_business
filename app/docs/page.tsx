"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import MayaBrand from "@/components/MayaBrand";
import ThemeToggle from "@/components/ThemeToggle";
import { useTheme } from "@/context/ThemeContext";

interface DocSection {
  id: string;
  eyebrow: string;
  title: string;
  metric: string;
  summary: string;
  highlights: string[];
  workflowSteps: { label: string; detail: string }[];
}

const DOC_SECTIONS: DocSection[] = [
  {
    id: "handles-calls",
    eyebrow: "VOICE RECEPTION",
    title: "Handles Calls",
    metric: "24/7 Instant Answer",
    summary:
      "MAYA answers inbound calls immediately with natural conversational speech, switches fluidly across supported languages, and extracts structured caller intent without hold music or rigid IVR trees.",
    highlights: [
      "Low-latency multilingual voice recognition across English, Hindi, Hinglish, Marathi, Spanish, French, and Arabic",
      "Real-time barge-in and interruption handling with natural conversational pacing",
      "Full call transcript, intent classification, and caller summary logged immediately",
    ],
    workflowSteps: [
      { label: "01 · Greet", detail: "Opens in the caller's language with a customized brand greeting." },
      { label: "02 · Understand", detail: "Detects request type: booking, pricing enquiry, support, or escalation." },
      { label: "03 · Resolve & Log", detail: "Captures structured caller context and triggers the right downstream workflow." },
    ],
  },
  {
    id: "books-appointments",
    eyebrow: "CALENDAR SYNC",
    title: "Books Appointments",
    metric: "Zero Double-Bookings",
    summary:
      "Connects directly to live calendar availability to propose open slots, confirm bookings in real time, reschedule conflicts, and keep teams synchronized without manual back-and-forth.",
    highlights: [
      "Live slot lookup respecting working hours, buffer windows, and staff availability",
      "Atomic conflict prevention before finalizing any reservation or reschedule",
      "Automatic confirmation and calendar payload dispatch right after call completion",
    ],
    workflowSteps: [
      { label: "01 · Check Slots", detail: "Queries real-time availability matching caller time preferences." },
      { label: "02 · Confirm", detail: "Locks the chosen window and verifies contact details cleanly." },
      { label: "03 · Sync", detail: "Writes the event and updates the workspace appointments feed instantly." },
    ],
  },
  {
    id: "qualifies-leads",
    eyebrow: "LEAD TRIAGE",
    title: "Qualifies Leads",
    metric: "Auto-Scored Intent",
    summary:
      "Evaluates every inbound prospect conversation against budget, timeline, urgency, and service fit—routing qualified profiles straight into your pipeline with clear priority signals.",
    highlights: [
      "Automatic intent scoring (High, Warm, Exploratory) derived from conversation context",
      "Structured extraction of company size, goal, preferred channel, and urgency window",
      "Zero dropped enquiries during peak call hours or after-hours traffic",
    ],
    workflowSteps: [
      { label: "01 · Probe", detail: "Asks concise, natural clarifying questions without sounding scripted." },
      { label: "02 · Score", detail: "Assigns fit and readiness metadata based on business criteria." },
      { label: "03 · Route", detail: "Surfaces qualified leads inside Workspace with next-step recommendations." },
    ],
  },
  {
    id: "automates-followups",
    eyebrow: "CONTINUITY",
    title: "Automates Follow-ups",
    metric: "Always On Track",
    summary:
      "Maintains momentum after every initial touchpoint by triggering timely reminders, status check-ins, and structured human handoffs whenever an enquiry awaits confirmation.",
    highlights: [
      "Configurable cadence rules for unanswered quotes, pending bookings, and no-shows",
      "Context-aware follow-up messages referencing the exact prior conversation",
      "Instant pause and clean handoff whenever a team member steps into the thread",
    ],
    workflowSteps: [
      { label: "01 · Trigger", detail: "Starts automatically when a conversation ends with an open action item." },
      { label: "02 · Sequence", detail: "Sends scheduled check-ins along pre-approved communication channels." },
      { label: "03 · Handoff", detail: "Marks completion or escalates immediately when human review is needed." },
    ],
  },
  {
    id: "provides-insights",
    eyebrow: "INTELLIGENCE",
    title: "Provides Insights",
    metric: "Live Outcomes",
    summary:
      "Aggregates call outcomes, conversion trends, peak hours, and recurring customer questions into clean executive analytics so teams spot revenue opportunities immediately.",
    highlights: [
      "Real-time resolution rate, booking conversion, and response-speed tracking",
      "Topic clustering to highlight recurring customer objections or high-demand services",
      "Export-ready metrics designed for weekly operations and leadership reviews",
    ],
    workflowSteps: [
      { label: "01 · Capture", detail: "Indexes outcome tags, duration, and intent metadata on every interaction." },
      { label: "02 · Analyze", detail: "Tracks daily resolution lift, conversion velocity, and lead quality shifts." },
      { label: "03 · Surface", detail: "Delivers clear operational summaries inside the MAYA Agent dashboard." },
    ],
  },
];

export default function DocsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-300 ${
        isDark ? "bg-[#060709] text-white" : "bg-[#FFFFFF] text-[#0F172A]"
      }`}
    >
      {/* Top Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark
            ? "bg-[#060709]/85 border-white/[0.08]"
            : "bg-white/85 border-slate-200/80"
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <MayaBrand animated={false} href="/" />
            <span
              className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-[0.08em] uppercase border ${
                isDark
                  ? "bg-white/[0.05] text-white/75 border-white/10"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              Docs
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              href="/#outcomes"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                isDark
                  ? "border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.10]"
                  : "border-slate-200 bg-slate-50 text-[#0F172A] hover:bg-slate-100"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Overview</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Sticky Index */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <p
                className={`text-[11px] font-medium uppercase tracking-[0.22em] mb-2.5 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                CAPABILITY REFERENCE
              </p>
              <h1 className="text-[28px] sm:text-[34px] font-light tracking-[-0.03em] leading-[1.08]">
                MAYA Agent Documentation
              </h1>
              <p
                className={`mt-3 text-[13.5px] leading-[1.6] ${
                  isDark ? "text-[#9ca3af]" : "text-[#475569]"
                }`}
              >
                How MAYA handles live customer conversations, calendar sync, lead
                qualification, automated follow-ups, and real-time analytics.
              </p>

              {/* Topic Jump Links */}
              <nav
                aria-label="Documentation sections"
                className="mt-6 flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 no-scrollbar"
              >
                {DOC_SECTIONS.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className={`shrink-0 px-3.5 py-2 rounded-xl text-[13px] font-medium border transition-colors ${
                      isDark
                        ? "border-white/[0.07] bg-white/[0.02] text-white/80 hover:text-white hover:bg-white/[0.06] hover:border-white/15"
                        : "border-slate-200/80 bg-slate-50/70 text-[#334155] hover:text-[#0F172A] hover:bg-slate-100"
                    }`}
                  >
                    {section.title}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Right Documentation Cards */}
          <div className="lg:col-span-8 space-y-6">
            {DOC_SECTIONS.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className={`scroll-mt-24 rounded-2xl border p-6 sm:p-8 transition-colors ${
                  isDark
                    ? "bg-[#0B0D12] border-white/[0.09]"
                    : "bg-[#F8FAFC] border-slate-200/90"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <span
                    className={`text-[10.5px] font-medium uppercase tracking-[0.22em] ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {section.eyebrow}
                  </span>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium border ${
                      isDark
                        ? "bg-white/[0.06] text-white/90 border-white/10"
                        : "bg-white text-[#0F172A] border-slate-200"
                    }`}
                  >
                    {section.metric}
                  </span>
                </div>

                <h2 className="text-[22px] sm:text-[25px] font-light tracking-[-0.02em]">
                  {section.title}
                </h2>
                <p
                  className={`mt-2.5 text-[14px] leading-[1.65] ${
                    isDark ? "text-[#9ca3af]" : "text-[#475569]"
                  }`}
                >
                  {section.summary}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {section.highlights.map((point) => (
                    <li
                      key={point}
                      className={`flex items-start gap-2.5 text-[13px] leading-[1.55] ${
                        isDark ? "text-slate-200" : "text-[#1E293B]"
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isDark ? "text-sky-300" : "text-sky-600"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div
                  className={`mt-6 pt-5 border-t grid grid-cols-1 sm:grid-cols-3 gap-3 ${
                    isDark ? "border-white/[0.07]" : "border-slate-200/80"
                  }`}
                >
                  {section.workflowSteps.map((step) => (
                    <div
                      key={step.label}
                      className={`rounded-xl p-3.5 border ${
                        isDark
                          ? "bg-white/[0.025] border-white/[0.06]"
                          : "bg-white border-slate-200/80"
                      }`}
                    >
                      <div
                        className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
                          isDark ? "text-white" : "text-[#0F172A]"
                        }`}
                      >
                        {step.label}
                      </div>
                      <p
                        className={`mt-1 text-[12px] leading-[1.5] ${
                          isDark ? "text-[#9ca3af]" : "text-[#475569]"
                        }`}
                      >
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}

            <div
              className={`rounded-2xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isDark
                  ? "bg-white/[0.03] border-white/[0.09]"
                  : "bg-[#0B0F17] text-white border-[#0B0F17]"
              }`}
            >
              <div>
                <h3 className="text-[17px] font-light tracking-[-0.01em]">
                  Ready to see MAYA live in action?
                </h3>
                <p className="text-[13px] text-slate-400 mt-0.5">
                  Open the workspace preview or return to the interactive landing walkthrough.
                </p>
              </div>
              <Link
                href="/workspace"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-medium bg-white text-[#0B0F17] hover:bg-neutral-100 transition-colors shrink-0"
              >
                <span>Open Workspace</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
