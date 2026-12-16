"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const COMPLEMENTARY_VIEWS: Record<string, { eyebrow: string; title: string; subtitle: string; summary: string }> = {
  knowledge: {
    eyebrow: "KNOWLEDGE BASE",
    title: "Business Playbooks & FAQ",
    subtitle: "Train MAYA on your services, pricing, hours, and booking rules.",
    summary: "14 verified policy documents synced across voice, WhatsApp, and web chat.",
  },
  analytics: {
    eyebrow: "ANALYTICS",
    title: "Conversion & Channel Attribution",
    subtitle: "Track how calls, chats, and follow-ups translate into booked revenue.",
    summary: "Phone and web channels drove 56% of qualified leads this week.",
  },
  tools: {
    eyebrow: "TOOLS & INTEGRATIONS",
    title: "Connected Calendar & CRM Sync",
    subtitle: "Manage calendar availability, webhooks, and outbound workflows.",
    summary: "Real-time bidirectional sync active with Google Calendar and CRM.",
  },
  help: {
    eyebrow: "HELP & SUPPORT",
    title: "Documentation & Workspace Status",
    subtitle: "Guides for onboarding your team, routing numbers, and API setup.",
    summary: "All voice, messaging, and scheduling services operating normally.",
  },
};

import WorkspaceHeader from "./WorkspaceHeader";
import WorkspaceSidebar from "./WorkspaceSidebar";
import WorkspaceMetricCards from "./WorkspaceMetricCards";
import WorkspaceLeadSourceChart from "./WorkspaceLeadSourceChart";
import WorkspaceAppointmentTrendChart from "./WorkspaceAppointmentTrendChart";
import WorkspaceRecentView from "./WorkspaceRecentView";
import WorkspaceSettingsView from "./WorkspaceSettingsView";
import WorkspaceLeadsView from "./WorkspaceLeadsView";
import WorkspaceAppointmentsView from "./WorkspaceAppointmentsView";
import WorkspaceCallsView from "./WorkspaceCallsView";
import WorkspaceFollowUpsView from "./WorkspaceFollowUpsView";
import WorkspaceContactsView from "./WorkspaceContactsView";
import WorkspaceRightRail from "./WorkspaceRightRail";

export default function WorkspaceDashboard() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [activeTab, setActiveTab] = useState("home");
  const [greeting, setGreeting] = useState("Good morning");
  const [dateStr, setDateStr] = useState("Mon, 22 Sep 2025");
  const [isAgentChatOpen, setIsAgentChatOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    if (hour >= 5 && hour < 12) setGreeting("Good morning");
    else if (hour >= 12 && hour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");

    setDateStr(
      new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(now)
    );
  }, []);

  return (
    <div
      className={`min-h-screen lg:h-screen lg:max-h-screen w-full flex flex-col font-sans transition-colors duration-300 selection:bg-neutral-500/20 overflow-x-clip lg:overflow-hidden ${isDark ? "bg-[#060709] text-white" : "bg-[#FFFFFF] text-[#0F172A]"
        }`}
    >
      {/* 1. Fixed Top Navigation Bar */}
      <WorkspaceHeader
        isAgentChatOpen={isAgentChatOpen}
        onToggleAgentChat={() => setIsAgentChatOpen((prev) => !prev)}
        isMobileSidebarOpen={isMobileSidebarOpen}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
      />

      {/* 2. Main 3-Column Workspace Frame (Strict 100vh Fill on Desktop, Responsive Scroll on Mobile/Tablet) */}
      <div className="flex-1 w-full flex relative lg:overflow-hidden min-h-0">
        {/* Left Sidebar */}
        <WorkspaceSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onTalkToMaya={() => {
            setIsAgentChatOpen(true);
            setActiveTab("conversations");
          }}
        />

        {/* Center Canvas & Right Rail Container */}
        <main className="flex-1 min-w-0 lg:h-full p-3.5 sm:p-4 lg:p-5 flex flex-col lg:flex-row gap-4.5 lg:overflow-hidden min-h-0">
          {/* Center Main Stage */}
          <div className="flex-1 min-w-0 lg:h-full flex flex-col justify-between gap-3 lg:overflow-hidden min-h-0">
            <AnimatePresence mode="wait">
              {activeTab === "recent" ? (
                <WorkspaceRecentView
                  key="recent-view"
                  onBackToOverview={() => setActiveTab("home")}
                />
              ) : activeTab === "settings" ? (
                <WorkspaceSettingsView
                  key="settings-view"
                  onBack={() => setActiveTab("home")}
                />
              ) : activeTab === "leads" ? (
                <WorkspaceLeadsView key="leads-view" />
              ) : activeTab === "appointments" ? (
                <WorkspaceAppointmentsView key="appointments-view" />
              ) : activeTab === "conversations" ? (
                <WorkspaceCallsView key="calls-view" />
              ) : activeTab === "follow-ups" ? (
                <WorkspaceFollowUpsView key="followups-view" />
              ) : activeTab === "contacts" ? (
                <WorkspaceContactsView key="contacts-view" />
              ) : COMPLEMENTARY_VIEWS[activeTab] ? (
                <motion.div
                  key={`view-${activeTab}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 min-w-0 flex flex-col justify-between gap-4"
                >
                  <div>
                    <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] inline-block animate-luxury-shimmer">
                      {COMPLEMENTARY_VIEWS[activeTab].eyebrow}
                    </span>
                    <h1
                      className={`mt-1 text-[23px] sm:text-[25px] font-light tracking-[-0.03em] leading-tight ${
                        isDark ? "text-white" : "text-[#0B0F17]"
                      }`}
                    >
                      {COMPLEMENTARY_VIEWS[activeTab].title}
                    </h1>
                    <p
                      className={`mt-1 text-[13px] ${
                        isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                      }`}
                    >
                      {COMPLEMENTARY_VIEWS[activeTab].subtitle}
                    </p>
                  </div>

                  <div
                    className={`flex-1 rounded-2xl border p-6 sm:p-8 flex flex-col items-start justify-center gap-4 ${
                      isDark
                        ? "bg-gradient-to-b from-[#111724]/95 via-[#0c101a]/95 to-[#080b12]/98 border-white/[0.09]"
                        : "bg-gradient-to-b from-white via-white to-[#F8FAFC] border-slate-200/90 shadow-2xs"
                    }`}
                  >
                    <p
                      className={`text-[14px] max-w-lg leading-relaxed ${
                        isDark ? "text-[#CBD5E1]" : "text-slate-700"
                      }`}
                    >
                      {COMPLEMENTARY_VIEWS[activeTab].summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab("home")}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                          isDark
                            ? "bg-white text-[#0B0F17] hover:bg-neutral-100"
                            : "bg-[#0B0F17] text-white hover:bg-[#1E293B]"
                        }`}
                      >
                        <span>Back to Dashboard</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAgentChatOpen(true)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-medium border transition-colors cursor-pointer ${
                          isDark
                            ? "border-white/[0.12] text-white/90 hover:bg-white/[0.06]"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        Ask MAYA Copilot
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="home-overview"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 min-w-0 lg:h-full flex flex-col justify-between gap-3.5 lg:overflow-hidden min-h-0"
                >
                  {/* Header Greeting Banner */}
                  <div className="flex items-center justify-between gap-4 select-none shrink-0">
                    <div>
                      <h1
                        className={`text-[23px] sm:text-[25px] font-light tracking-[-0.03em] leading-tight ${isDark ? "text-white" : "text-[#0B0F17]"
                          }`}
                      >
                        {greeting}, Sujal.
                      </h1>
                      <p
                        className={`text-[12.5px] sm:text-[13px] font-normal leading-normal mt-1 ${isDark ? "text-[#9ca3af]" : "text-[#64748B]"
                          }`}
                      >
                        Here&apos;s what&apos;s happening with your workspace today.
                      </p>
                    </div>

                    {/* Actions Row */}
                    <div className="flex items-center gap-2 shrink-0">
                      <motion.button
                        type="button"
                        onClick={() => setActiveTab("recent")}
                        title="Recent activity"
                        whileHover="hover"
                        whileTap={{ scale: 0.95 }}
                        className={`group relative h-8.5 w-8.5 rounded-full border flex items-center justify-center transition-colors duration-200 cursor-pointer ${isDark
                            ? "bg-white/[0.04] border-white/[0.08] text-neutral-300 hover:text-white hover:bg-white/[0.08] hover:border-white/15"
                            : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                          }`}
                      >
                        <motion.div
                          variants={{
                            hover: { rotate: 360, scale: 1.15 },
                          }}
                          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                          className="flex items-center justify-center"
                        >
                          <Clock className="w-3.5 h-3.5 stroke-[1.8]" />
                        </motion.div>
                      </motion.button>

                      {/* Date Badge */}
                      <div
                        className={`inline-flex items-center gap-2 h-8.5 px-3 rounded-full border text-[11.5px] font-normal tracking-tight shrink-0 transition-all ${isDark
                            ? "bg-white/[0.04] border-white/[0.08] text-neutral-300"
                            : "bg-white border-slate-200 text-slate-700 shadow-2xs"
                          }`}
                      >
                        <Calendar aria-hidden="true" className={`w-3.5 h-3.5 stroke-[1.8] ${isDark ? "text-neutral-400" : "text-slate-500"}`} />
                        <span>{dateStr}</span>
                      </div>
                    </div>
                  </div>

                  {/* 4 KPI Top Cards */}
                  <WorkspaceMetricCards />

                  {/* Analytics Row: Lead Source (Donut) & Appointment Trend (Spline) taking full remaining height */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 flex-1 min-h-0">
                    <WorkspaceLeadSourceChart />
                    <WorkspaceAppointmentTrendChart />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Rail: MAYA Autonomous Agent Copilot Window with Above Toggle Bar */}
          <AnimatePresence initial={false}>
            {isAgentChatOpen && (
              <motion.div
                key="agent-chat-rail"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-y-0 right-0 z-40 w-[min(340px,100vw)] lg:static lg:z-auto lg:w-[340px] shrink-0 h-full min-h-0 overflow-hidden select-none shadow-2xl lg:shadow-none"
              >
                <div className="w-full lg:w-[340px] h-full overflow-hidden shrink-0">
                  <WorkspaceRightRail onClose={() => setIsAgentChatOpen(false)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
