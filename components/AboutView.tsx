"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Cpu,
  Globe,
  Layers,
  Pause,
  Play,
  Smartphone,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useTheme } from "@/context/ThemeContext";
import { usePageLoad } from "@/context/PageLoadContext";

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

type AboutTabId =
  | "overview"
  | "services"
  | "delivery"
  | "work"
  | "principles";

interface TabOption {
  id: AboutTabId;
  label: string;
}

const ABOUT_TABS: TabOption[] = [
  { id: "overview", label: "Company Overview" },
  { id: "services", label: "Consultancy & Services" },
  { id: "delivery", label: "Delivery Process" },
  { id: "work", label: "Consulted Customers" },
  { id: "principles", label: "Operating Principles" },
];

interface ServiceCapability {
  tag: string;
  title: string;
  description: string;
  deliverables: string[];
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const IDENTITY_METRICS = [
  {
    label: "Company",
    value: "IT, Consulting & AI Software",
  },
  {
    label: "Advisory Arm",
    value: "MAYA Consultancy & Services",
  },
  {
    label: "Core Delivery",
    value: "SaaS Products, Apps & Software",
  },
];

const CONSULTANCY_CAPABILITIES: ServiceCapability[] = [
  {
    tag: "CONSULTANCY",
    title: "IT & Technology Consulting",
    description:
      "Through MAYA Consultancy & Services, we advise teams on architecture, cloud readiness, stack selection, and engineering strategy.",
    deliverables: [
      "Technical architecture & stack audits",
      "Product engineering roadmaps",
      "Scalability, security & cloud guidance",
    ],
    icon: Compass,
  },
  {
    tag: "SAAS PRODUCTS",
    title: "SaaS Product Engineering",
    description:
      "End-to-end engineering of multi-tenant SaaS products — built for smooth onboarding, role-based workspaces, and reliable APIs.",
    deliverables: [
      "Full-stack SaaS web platforms",
      "Authentication, workspaces & billing foundations",
      "Resilient APIs & production deployment",
    ],
    icon: Layers,
  },
  {
    tag: "APPS & SOFTWARE",
    title: "Apps & Custom Software",
    description:
      "Purpose-built web applications, mobile-ready products, and custom software tailored around real business workflows.",
    deliverables: [
      "Web & cross-platform application builds",
      "Client portals & operational dashboards",
      "Workflow automation & API integrations",
    ],
    icon: Smartphone,
  },
  {
    tag: "AI SYSTEMS",
    title: "AI Systems & Automation",
    description:
      "Applied AI built directly into operations — from voice receptionists and intelligent agents to automated intake pipelines.",
    deliverables: [
      "Voice AI & customer reception workflows",
      "Domain-grounded MAYA Agent systems",
      "Automated scheduling, triage & CRM sync",
    ],
    icon: Cpu,
  },
];

const DELIVERY_STEPS = [
  {
    phase: "DISCOVER",
    title: "Discover & Consult",
    detail:
      "Map business objectives, user workflows, and technical constraints before writing production code.",
  },
  {
    phase: "ARCHITECT",
    title: "Architect & Design",
    detail:
      "Clean data models, clear system boundaries, and restrained interfaces engineered for clarity.",
  },
  {
    phase: "BUILD",
    title: "Build & Ship SaaS",
    detail:
      "Iterative engineering across applications, backend services, and AI workflows with verification.",
  },
  {
    phase: "SCALE",
    title: "Scale & Advise",
    detail:
      "Ongoing MAYA consultancy, performance hardening, and feature evolution as usage grows.",
  },
];

const OPERATING_PRINCIPLES = [
  {
    eyebrow: "CLARITY OVER COMPLEXITY",
    title: "Software that reduces noise",
    summary:
      "Every interface and workflow is stripped down to essential decisions so teams focus on outcomes rather than managing tools.",
  },
  {
    eyebrow: "PRODUCT & SERVICE ALIGNMENT",
    title: "Advisory grounded in shipping",
    summary:
      "Because MAYA builds and operates its own AI SaaS platforms alongside client work, our consultancy comes directly from production engineering.",
  },
  {
    eyebrow: "BUILT FOR CONTINUITY",
    title: "Reliable foundations at scale",
    summary:
      "Clean architecture, responsive experiences, and disciplined execution ensure applications remain dependable long after launch.",
  },
];

export default function AboutView() {
  const { theme } = useTheme();
  const { setPageReady } = usePageLoad();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<AboutTabId>("overview");
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const tabRefs = useRef<Partial<Record<AboutTabId, HTMLButtonElement | null>>>({});
  const panelRefs = useRef<Partial<Record<AboutTabId, HTMLDivElement | null>>>({});
  const fitteeVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setPageReady(true);
  }, [setPageReady]);

  // Autoplay silent Fittee walkthrough only when Consulted Customers tab is open (unless reduced motion is active).
  useEffect(() => {
    const video = fitteeVideoRef.current;
    if (!video) return;

    video.muted = true;
    video.volume = 0;

    if (activeTab === "work") {
      if (!shouldReduceMotion) {
        const playAttempt = video.play();
        if (playAttempt !== undefined) {
          playAttempt.catch(() => {
            setIsVideoPlaying(false);
          });
        }
      }
    } else if (!video.paused) {
      video.pause();
    }
  }, [activeTab, shouldReduceMotion]);

  const toggleVideoPlay = () => {
    const video = fitteeVideoRef.current;
    if (!video) return;
    video.muted = true;
    video.volume = 0;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  // Keep find-in-page results reachable by activating matching hidden="until-found" panels.
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    for (const tab of ABOUT_TABS) {
      const panelEl = panelRefs.current[tab.id];
      if (!panelEl) continue;
      const handleBeforeMatch = () => setActiveTab(tab.id);
      panelEl.addEventListener("beforematch", handleBeforeMatch);
      cleanups.push(() => panelEl.removeEventListener("beforematch", handleBeforeMatch));
    }
    return () => cleanups.forEach((fn) => fn());
  }, []);

  const selectAndFocusTab = (tabId: AboutTabId) => {
    setActiveTab(tabId);
    const btn = tabRefs.current[tabId];
    if (btn) {
      btn.focus();
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (currentIdx + 1) % ABOUT_TABS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (currentIdx - 1 + ABOUT_TABS.length) % ABOUT_TABS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = ABOUT_TABS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      selectAndFocusTab(ABOUT_TABS[nextIdx].id);
    }
  };

  const dividerColor = isDark ? "border-white/[0.08]" : "border-slate-200/85";
  const mutedBody = isDark ? "text-slate-300" : "text-slate-600";
  const eyebrowTone = isDark ? "text-slate-400" : "text-slate-500";

  const renderPanelFooter = (nextId: AboutTabId, nextLabel: string) => (
    <div className={`mt-6 pt-4 border-t flex items-center justify-between gap-4 ${dividerColor}`}>
      <span className={`text-[12px] ${eyebrowTone}`}>
        MAYA IT, Consulting &amp; AI Software
      </span>
      <button
        type="button"
        onClick={() => selectAndFocusTab(nextId)}
        className={`group inline-flex items-center gap-1.5 text-[12.5px] font-medium transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 rounded-sm ${
          isDark
            ? "text-white hover:text-slate-300 focus-visible:ring-white/80"
            : "text-[#0B0F17] hover:text-slate-600 focus-visible:ring-slate-500"
        }`}
      >
        <span>{nextLabel}</span>
        <ArrowRight
          aria-hidden="true"
          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </button>
    </div>
  );

  return (
    <div
      className={`min-h-dvh flex flex-col font-sans transition-colors duration-300 ${
        isDark ? "bg-[#060709] text-white" : "bg-[#FFFFFF] text-[#0B0F17]"
      }`}
    >
      {/* Subtle Top Cold-Aura Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[360px] z-0"
        style={{
          background: isDark
            ? "radial-gradient(ellipse 65% 55% at 50% -10%, rgba(148, 197, 255, 0.08), rgba(148, 163, 184, 0.025) 50%, transparent 80%)"
            : "radial-gradient(ellipse 65% 55% at 50% -10%, rgba(15, 23, 42, 0.04), rgba(100, 116, 139, 0.015) 50%, transparent 80%)",
        }}
      />

      <Navbar />

      {/* Full-width workspace: Far-left sidebar starts at top alongside main right view so everything fits cleanly in one screen */}
      <main id="main-content" className="relative z-10 flex-1 pt-24 sm:pt-26 pb-10 sm:pb-12">
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-9">
            {/* Far-Left Cardless Documentation Index */}
            <aside className="w-full lg:w-[224px] xl:w-[240px] shrink-0 lg:sticky lg:top-24">
              <p className={`text-[10.5px] font-medium uppercase tracking-[0.22em] mb-3.5 ${eyebrowTone}`}>
                ABOUT MAYA
              </p>

              <div
                role="tablist"
                aria-label="About MAYA sections"
                className={`flex lg:flex-col gap-5 lg:gap-1 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b lg:border-b-0 lg:border-l ${dividerColor}`}
              >
                {ABOUT_TABS.map((tab, idx) => {
                  const isSelected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[tab.id] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => selectAndFocusTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`group relative flex-none lg:w-full pb-2.5 lg:py-2 lg:pl-4 lg:pr-1 text-left text-[13.5px] font-medium tracking-[-0.005em] transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 rounded-sm whitespace-nowrap ${
                        isSelected
                          ? isDark
                            ? "text-white focus-visible:ring-white/80"
                            : "text-[#0B0F17] focus-visible:ring-slate-500"
                          : isDark
                            ? "text-slate-400 hover:text-slate-200 focus-visible:ring-white/50"
                            : "text-slate-500 hover:text-[#0B0F17] focus-visible:ring-slate-400"
                      }`}
                    >
                      {isSelected && (
                        <>
                          <motion.span
                            layoutId="aboutRailMobileIndicator"
                            aria-hidden="true"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 320, damping: 32 }
                            }
                            className={`lg:hidden pointer-events-none absolute bottom-0 inset-x-0 h-[2px] ${
                              isDark ? "bg-white" : "bg-[#0B0F17]"
                            }`}
                          />
                          <motion.span
                            layoutId="aboutRailDesktopIndicator"
                            aria-hidden="true"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 320, damping: 32 }
                            }
                            className={`hidden lg:block pointer-events-none absolute -left-px top-1.5 bottom-1.5 w-[2px] ${
                              isDark ? "bg-white" : "bg-[#0B0F17]"
                            }`}
                          />
                        </>
                      )}

                      <span className="inline-block transition-transform duration-200 lg:group-hover:translate-x-0.5">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Clean Text Action Links in Sidebar */}
              <div className={`hidden lg:flex flex-col gap-2.5 mt-7 pt-5 border-t ${dividerColor}`}>
                <Link
                  href="/contact"
                  className={`group inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors duration-200 outline-none focus-visible:ring-2 w-fit ${
                    isDark
                      ? "text-white hover:text-slate-300 focus-visible:ring-white/80"
                      : "text-[#0B0F17] hover:text-slate-600 focus-visible:ring-slate-500"
                  }`}
                >
                  <span>Talk to our team</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
                <Link
                  href="/#maya-receptionist"
                  className={`text-[13px] transition-colors duration-200 outline-none focus-visible:ring-2 w-fit ${
                    isDark
                      ? "text-slate-400 hover:text-white focus-visible:ring-white/60"
                      : "text-slate-500 hover:text-[#0B0F17] focus-visible:ring-slate-400"
                  }`}
                >
                  Explore products
                </Link>
              </div>
            </aside>

            {/* Right Documentation Stage (sized cleanly to stay visible within one desktop viewport) */}
            <div className="flex-1 min-w-0 w-full">
              {/* Panel 1: Company Overview (contains primary H1 + Identity + Overview cleanly inside one screen) */}
              <div
                ref={(el) => {
                  panelRefs.current.overview = el;
                }}
                role="tabpanel"
                aria-labelledby="tab-overview"
                tabIndex={activeTab === "overview" ? 0 : undefined}
                hidden={activeTab === "overview" ? undefined : ("until-found" as unknown as boolean)}
                className="outline-none"
              >
                <motion.div
                  key={activeTab === "overview" ? "overview-active" : "overview-idle"}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: EASE_EXPO }}
                  className="space-y-5"
                >
                  <div>
                    <p className={`text-[11px] font-medium uppercase tracking-[0.22em] mb-2.5 ${eyebrowTone}`}>
                      ABOUT MAYA · IT, CONSULTING &amp; AI SOFTWARE
                    </p>

                    <h1 className="text-[clamp(1.9rem,3.3vw,2.95rem)] font-light tracking-[-0.035em] leading-[1.07] text-balance">
                      <span>Engineering intelligent software. </span>
                      <span className={isDark ? "text-slate-400" : "text-slate-500"}>
                        Consulting teams built to scale.
                      </span>
                    </h1>

                    <p className={`mt-3.5 text-[14.5px] sm:text-[15.5px] leading-[1.65] max-w-3xl ${mutedBody}`}>
                      MAYA is an IT, consulting, and AI software building company. Alongside
                      our flagship automation platforms, we operate{" "}
                      <span className={isDark ? "text-white font-medium" : "text-[#0B0F17] font-medium"}>
                        MAYA Consultancy &amp; Services
                      </span>{" "}
                      — helping businesses architect, consult on, and build production SaaS
                      products, web and mobile applications, and custom software systems.
                    </p>
                  </div>

                  {/* Open Editorial Identity Specification Bar (Hairlines Only, No Card Box) */}
                  <dl
                    className={`grid grid-cols-1 sm:grid-cols-3 py-4 border-y gap-4 sm:gap-0 ${dividerColor} ${
                      isDark
                        ? "sm:divide-x divide-white/[0.08]"
                        : "sm:divide-x divide-slate-200/85"
                    }`}
                  >
                    {IDENTITY_METRICS.map((item, idx) => (
                      <div key={item.label} className={idx === 0 ? "sm:pr-6" : "sm:px-6"}>
                        <dt className={`text-[10.5px] font-medium uppercase tracking-[0.18em] ${eyebrowTone}`}>
                          {item.label}
                        </dt>
                        <dd className="mt-1 text-[14.5px] font-medium tracking-[-0.01em]">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Cardless Company Overview Narrative Split */}
                  <div className="pt-1">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start">
                      <div className="md:col-span-5">
                        <p className={`text-[10.5px] font-medium uppercase tracking-[0.2em] ${eyebrowTone}`}>
                          COMPANY OVERVIEW
                        </p>
                        <h2 className="mt-2 text-[clamp(1.35rem,2.1vw,1.72rem)] font-light tracking-[-0.025em] leading-[1.18]">
                          Advisory precision paired with full-stack execution.
                        </h2>
                      </div>

                      <div className={`md:col-span-7 space-y-3 text-[14px] sm:text-[14.5px] leading-[1.68] ${mutedBody}`}>
                        <p>
                          Modern businesses rarely need advice isolated from implementation. MAYA
                          combines technical consultancy with hands-on engineering — bridging
                          product vision, architecture, and deployment under one accountable team.
                        </p>
                        <p>
                          Our work spans two pillars: our intelligent business software suite and{" "}
                          <strong className={isDark ? "text-white font-medium" : "text-[#0B0F17] font-medium"}>
                            MAYA Consultancy &amp; Services
                          </strong>
                          , partnering directly with organizations to launch SaaS platforms, custom
                          apps, and digital products.
                        </p>
                      </div>
                    </div>
                  </div>

                  {renderPanelFooter("services", "Next: Consultancy & Services")}
                </motion.div>
              </div>

              {/* Panel 2: Consultancy & Services */}
              <div
                ref={(el) => {
                  panelRefs.current.services = el;
                }}
                role="tabpanel"
                aria-labelledby="tab-services"
                tabIndex={activeTab === "services" ? 0 : undefined}
                hidden={activeTab === "services" ? undefined : ("until-found" as unknown as boolean)}
                className="outline-none"
              >
                <motion.div
                  key={activeTab === "services" ? "services-active" : "services-idle"}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: EASE_EXPO }}
                >
                  <div className="mb-5">
                    <p className={`text-[11px] font-medium uppercase tracking-[0.2em] ${eyebrowTone}`}>
                      MAYA CONSULTANCY &amp; SERVICES
                    </p>
                    <h2 className="mt-1.5 text-[clamp(1.35rem,2.1vw,1.75rem)] font-light tracking-[-0.025em] leading-[1.15]">
                      Consultancy and engineering for built SaaS products, apps, and software.
                    </h2>
                    <p className={`mt-1.5 text-[13.5px] leading-[1.58] max-w-3xl ${mutedBody}`}>
                      We partner with founders, operators, and enterprises as a dedicated IT
                      and AI software team from initial specification to production rollout.
                    </p>
                  </div>

                  {/* Cardless 2x2 Architectural Hairline Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
                    {CONSULTANCY_CAPABILITIES.map((cap) => {
                      const IconComponent = cap.icon;
                      return (
                        <article
                          key={cap.title}
                          className={`pt-4 border-t flex flex-col justify-between ${dividerColor}`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <span className={`text-[10.5px] font-medium uppercase tracking-[0.2em] ${eyebrowTone}`}>
                                {cap.tag}
                              </span>
                              <IconComponent
                                className={`w-4 h-4 ${eyebrowTone}`}
                                aria-hidden={true}
                              />
                            </div>

                            <h3 className="mt-2 text-[17px] font-medium tracking-[-0.015em]">
                              {cap.title}
                            </h3>

                            <p className={`mt-1 text-[13px] leading-[1.56] ${mutedBody}`}>
                              {cap.description}
                            </p>
                          </div>

                          <ul
                            className={`mt-2.5 space-y-1 text-[12px] ${
                              isDark ? "text-slate-300" : "text-slate-700"
                            }`}
                          >
                            {cap.deliverables.map((point) => (
                              <li key={point} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className={`mt-1.5 w-1 h-1 rounded-full shrink-0 ${
                                    isDark ? "bg-slate-400" : "bg-slate-500"
                                  }`}
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </article>
                      );
                    })}
                  </div>

                  {renderPanelFooter("delivery", "Next: Delivery Process")}
                </motion.div>
              </div>

              {/* Panel 3: Delivery Process */}
              <div
                ref={(el) => {
                  panelRefs.current.delivery = el;
                }}
                role="tabpanel"
                aria-labelledby="tab-delivery"
                tabIndex={activeTab === "delivery" ? 0 : undefined}
                hidden={activeTab === "delivery" ? undefined : ("until-found" as unknown as boolean)}
                className="outline-none"
              >
                <motion.div
                  key={activeTab === "delivery" ? "delivery-active" : "delivery-idle"}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: EASE_EXPO }}
                >
                  <div className="mb-6">
                    <p className={`text-[11px] font-medium uppercase tracking-[0.2em] ${eyebrowTone}`}>
                      DELIVERY PROCESS
                    </p>
                    <h2 className="mt-2 text-[clamp(1.45rem,2.4vw,2rem)] font-light tracking-[-0.025em] leading-[1.15]">
                      A structured path from idea to production software.
                    </h2>
                    <p className={`mt-2 text-[14px] leading-[1.6] max-w-2xl ${mutedBody}`}>
                      Every MAYA Consultancy &amp; Services engagement follows four focused milestones
                      to keep architecture, quality, and launch velocity aligned.
                    </p>
                  </div>

                  {/* Cardless 2x2 Editorial Milestone Grid */}
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7">
                    {DELIVERY_STEPS.map((item) => (
                      <li
                        key={item.phase}
                        className={`pt-4 border-t ${dividerColor}`}
                      >
                        <p className={`text-[10.5px] font-medium tracking-[0.2em] ${eyebrowTone}`}>
                          {item.phase}
                        </p>
                        <h3 className="mt-2 text-[18px] font-medium tracking-[-0.015em]">
                          {item.title}
                        </h3>
                        <p className={`mt-1.5 text-[13.5px] leading-[1.65] ${mutedBody}`}>
                          {item.detail}
                        </p>
                      </li>
                    ))}
                  </ol>

                  {renderPanelFooter("work", "Next: Consulted Customers")}
                </motion.div>
              </div>

              {/* Panel 4: Consulted Customers (Fittee) */}
              <div
                ref={(el) => {
                  panelRefs.current.work = el;
                }}
                role="tabpanel"
                aria-labelledby="tab-work"
                tabIndex={activeTab === "work" ? 0 : undefined}
                hidden={activeTab === "work" ? undefined : ("until-found" as unknown as boolean)}
                className="outline-none"
              >
                <motion.div
                  key={activeTab === "work" ? "work-active" : "work-idle"}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: EASE_EXPO }}
                >
                  <div className="mb-5">
                    <p className={`text-[11px] font-medium uppercase tracking-[0.2em] ${eyebrowTone}`}>
                      CONSULTED CUSTOMERS
                    </p>
                    <h2 className="mt-1.5 text-[clamp(1.35rem,2.1vw,1.75rem)] font-light tracking-[-0.025em] leading-[1.15]">
                      Products and platforms we have built &amp; consulted.
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)] gap-6 lg:gap-8 items-center">
                    {/* Left Cardless Customer Summary */}
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] ${eyebrowTone}`}>
                          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Website Built &amp; Consulted</span>
                        </div>

                        <h3 className="mt-2.5 text-[28px] sm:text-[32px] font-light tracking-[-0.03em]">
                          Fittee
                        </h3>

                        <p className={`mt-2 text-[13.5px] sm:text-[14px] leading-[1.65] ${mutedBody}`}>
                          MAYA partnered with Fittee as their IT, web engineering, and
                          technical consultancy partner — guiding storefront architecture,
                          product design, and end-to-end launch for{" "}
                          <a
                            href="https://www.fittee.in/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`underline underline-offset-4 transition-colors ${
                              isDark
                                ? "text-white hover:text-slate-300"
                                : "text-[#0B0F17] hover:text-slate-600"
                            }`}
                          >
                            www.fittee.in
                          </a>
                          .
                        </p>

                        <dl
                          className={`mt-5 pt-4 border-t grid grid-cols-2 lg:grid-cols-1 gap-3 ${dividerColor}`}
                        >
                          <div>
                            <dt className={`text-[10px] uppercase tracking-[0.18em] ${eyebrowTone}`}>
                              Engagement
                            </dt>
                            <dd className="mt-0.5 text-[13px] font-medium">
                              Built &amp; Consulted by MAYA
                            </dd>
                          </div>
                          <div>
                            <dt className={`text-[10px] uppercase tracking-[0.18em] ${eyebrowTone}`}>
                              Practice
                            </dt>
                            <dd className="mt-0.5 text-[13px] font-medium">
                              Web &amp; Product Consultancy
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="mt-5">
                        <a
                          href="https://www.fittee.in/"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Visit Fittee website (opens in a new tab)"
                          className={`group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-medium tracking-tight transition-all duration-200 active:scale-[0.98] outline-none focus-visible:ring-2 ${
                            isDark
                              ? "bg-white text-[#060709] hover:bg-neutral-100 focus-visible:ring-white/80"
                              : "bg-[#0B0F17] text-white hover:bg-slate-800 focus-visible:ring-slate-500"
                          }`}
                        >
                          <span>Visit fittee.in</span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </a>
                      </div>
                    </div>

                    {/* Right Standalone Silent Video Stage (No Window Card, Play/Pause Only) */}
                    <div
                      className={`group/stage relative rounded-[20px] overflow-hidden aspect-[848/478] bg-[#060709] transition-shadow duration-300 ${
                        isDark
                          ? "ring-1 ring-white/[0.12] shadow-[0_28px_70px_rgba(0,0,0,0.72)]"
                          : "ring-1 ring-slate-900/[0.08] shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
                      }`}
                    >
                      <video
                        ref={fitteeVideoRef}
                        width={848}
                        height={478}
                        poster="/videos/fittee-poster.webp"
                        preload={activeTab === "work" ? "metadata" : "none"}
                        muted
                        loop
                        playsInline
                        disableRemotePlayback
                        onClick={toggleVideoPlay}
                        onPlay={() => setIsVideoPlaying(true)}
                        onPause={() => setIsVideoPlaying(false)}
                        onVolumeChange={(e) => {
                          if (!e.currentTarget.muted || e.currentTarget.volume !== 0) {
                            e.currentTarget.muted = true;
                            e.currentTarget.volume = 0;
                          }
                        }}
                        onTimeUpdate={(e) => {
                          const v = e.currentTarget;
                          if (v.duration > 0) {
                            setVideoProgress((v.currentTime / v.duration) * 100);
                          }
                        }}
                        aria-label="Silent walkthrough recording of the Fittee website built and consulted by MAYA"
                        className="w-full h-full object-cover block cursor-pointer"
                      >
                        <source src="/videos/VID-20261203-WA0001.mp4" type="video/mp4" />
                      </video>

                      {/* Minimal Single Play / Pause Pill Control */}
                      <button
                        type="button"
                        onClick={toggleVideoPlay}
                        aria-label={isVideoPlaying ? "Pause Fittee walkthrough video" : "Play Fittee walkthrough video"}
                        aria-pressed={isVideoPlaying}
                        className="absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-md text-[12px] font-medium tracking-tight shadow-lg transition-all duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/85"
                      >
                        {isVideoPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Play</span>
                          </>
                        )}
                      </button>

                      {/* Ambient 2px Progress Hairline */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/15"
                      >
                        <div
                          className="h-full bg-white/85 transition-[width] duration-150 ease-linear"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {renderPanelFooter("principles", "Next: Operating Principles")}
                </motion.div>
              </div>

              {/* Panel 5: Operating Principles */}
              <div
                ref={(el) => {
                  panelRefs.current.principles = el;
                }}
                role="tabpanel"
                aria-labelledby="tab-principles"
                tabIndex={activeTab === "principles" ? 0 : undefined}
                hidden={activeTab === "principles" ? undefined : ("until-found" as unknown as boolean)}
                className="outline-none"
              >
                <motion.div
                  key={activeTab === "principles" ? "principles-active" : "principles-idle"}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: EASE_EXPO }}
                >
                  <div className="mb-6">
                    <p className={`text-[11px] font-medium uppercase tracking-[0.2em] ${eyebrowTone}`}>
                      OPERATING PRINCIPLES
                    </p>
                    <h2 className="mt-2 text-[clamp(1.45rem,2.4vw,2rem)] font-light tracking-[-0.025em] leading-[1.15]">
                      How we think about software and partnerships.
                    </h2>
                    <p className={`mt-2 text-[14px] leading-[1.6] max-w-2xl ${mutedBody}`}>
                      Engineering standards that shape both our SaaS suite and every MAYA
                      Consultancy &amp; Services engagement.
                    </p>
                  </div>

                  {/* Cardless 3-Column Hairline Principles */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {OPERATING_PRINCIPLES.map((pillar) => (
                      <article
                        key={pillar.eyebrow}
                        className={`pt-4 border-t ${dividerColor}`}
                      >
                        <p className={`text-[10.5px] font-medium uppercase tracking-[0.18em] ${eyebrowTone}`}>
                          {pillar.eyebrow}
                        </p>
                        <h3 className="mt-2.5 text-[17.5px] font-medium tracking-[-0.015em]">
                          {pillar.title}
                        </h3>
                        <p className={`mt-2 text-[13.5px] leading-[1.65] ${mutedBody}`}>
                          {pillar.summary}
                        </p>
                      </article>
                    ))}
                  </div>

                  {renderPanelFooter("overview", "Back to Company Overview")}
                </motion.div>
              </div>

              {/* Mobile / Tablet Quick CTA (hidden on lg+ where it sits in left sidebar) */}
              <div className={`lg:hidden mt-8 pt-6 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${dividerColor}`}>
                <div>
                  <p className={`text-[10.5px] font-medium uppercase tracking-[0.18em] ${eyebrowTone}`}>
                    WORK WITH MAYA
                  </p>
                  <p className={`mt-1 text-[13.5px] leading-[1.55] ${mutedBody}`}>
                    Need consultancy or custom SaaS, app, or AI software delivery?
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    href="/contact"
                    className={`group inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-full text-[13px] font-medium tracking-tight transition-all duration-200 ${
                      isDark
                        ? "bg-white text-[#060709] hover:bg-neutral-100"
                        : "bg-[#0B0F17] text-white hover:bg-slate-800"
                    }`}
                  >
                    <span>Talk to our team</span>
                    <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/#maya-receptionist"
                    className={`inline-flex items-center px-4 py-2.5 rounded-full text-[13px] font-medium border ${
                      isDark
                        ? "border-white/[0.12] text-slate-200 hover:bg-white/[0.06]"
                        : "border-slate-300 text-[#0B0F17] hover:bg-white"
                    }`}
                  >
                    Explore products
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
