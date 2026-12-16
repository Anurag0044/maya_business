"use client";

import React, { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface SceneProps {
  isActive: boolean;
  isDark?: boolean;
}

// Note: On Dark Mode (isDark=true), conversational cards use a luxury white surface;
// on Light Mode (isDark=false), they use dark obsidian (#080A10) to harmonize with MayaReceptionist.

function OutcomeEmblemFrame({
  isActive,
  isDark = true,
  children,
}: {
  isActive: boolean;
  isDark?: boolean;
  children: React.ReactNode;
}) {
  const shouldReduceMotion = useReducedMotion();
  const animateMotion = isActive && !shouldReduceMotion;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-b from-[#FFFFFF] to-[#F4F6FA]"
          : "bg-[#080A10]"
      }`}
    >
      {/* Soft radial ambient bloom */}
      <motion.div
        className="absolute inset-0"
        animate={
          animateMotion
            ? { opacity: [0.65, 1, 0.65] }
            : { opacity: isActive ? 0.85 : 0.35 }
        }
        transition={
          animateMotion
            ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.5, ease: "easeOut" }
        }
        style={{
          background: isDark
            ? "radial-gradient(circle at 50% 42%, rgba(14, 165, 233, 0.08) 0%, rgba(148, 163, 184, 0.07) 42%, transparent 72%)"
            : "radial-gradient(circle at 50% 42%, rgba(148, 163, 184, 0.14) 0%, rgba(56, 189, 248, 0.05) 42%, transparent 72%)",
        }}
      />

      {/* Minimal Centered Icon Emblem */}
      <div className="absolute inset-x-0 top-10 bottom-36 flex items-center justify-center">
        <div
          className={`relative w-15 h-15 sm:w-16 sm:h-16 rounded-2xl border flex items-center justify-center backdrop-blur-xl transition-all duration-500 motion-reduce:transition-none ${
            isDark
              ? isActive
                ? "bg-white/95 border-slate-200/95 text-[#0F172A] shadow-[0_14px_34px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,0.9)] scale-100"
                : "bg-white/80 border-slate-200/75 text-[#475569] shadow-[0_8px_20px_rgba(15,23,42,0.05)] scale-95"
              : isActive
                ? "bg-[#0B0E14]/75 border-white/[0.14] text-white shadow-[0_12px_36px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.09)] scale-100"
                : "bg-[#0B0E14]/45 border-white/[0.08] text-white/60 scale-95"
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function HandlesCallsScene({ isActive, isDark = true }: SceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const animateMotion = isActive && !shouldReduceMotion;
  const cyanStroke = isDark ? "#0284C7" : "#7DD3FC";
  const amberStroke = isDark ? "#D97706" : "#FBBF24";

  return (
    <OutcomeEmblemFrame isActive={isActive} isDark={isDark}>
      <svg
        className="w-6 h-6 sm:w-7 sm:h-7 stroke-current fill-none overflow-visible"
        viewBox="0 0 24 24"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Handset with calm periodic tilt */}
        <motion.path
          d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"
          style={{ transformOrigin: "10px 14px" }}
          animate={animateMotion ? { rotate: [0, -5, 4, -2, 0] } : { rotate: 0 }}
          transition={
            animateMotion
              ? {
                  duration: 0.9,
                  repeat: Infinity,
                  repeatDelay: 2.3,
                  ease: "easeInOut",
                }
              : { duration: 0.35, ease: "easeOut" }
          }
        />

        {/* Inner acoustic signal arc (icy-cyan) */}
        <motion.path
          d="M13 6a5 5 0 0 1 5 5"
          stroke={cyanStroke}
          animate={
            animateMotion
              ? { opacity: [0.24, 0.95, 0.24], scale: [0.96, 1.03, 0.96] }
              : { opacity: isActive ? 0.9 : 0.45, scale: 1 }
          }
          style={{ transformOrigin: "13px 11px" }}
          transition={
            animateMotion
              ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.35, ease: "easeOut" }
          }
        />

        {/* Outer acoustic signal arc (warm-amber) */}
        <motion.path
          d="M13 2a9 9 0 0 1 9 9"
          stroke={amberStroke}
          animate={
            animateMotion
              ? { opacity: [0.16, 0.85, 0.16], scale: [0.96, 1.04, 0.96] }
              : { opacity: isActive ? 0.8 : 0.35, scale: 1 }
          }
          style={{ transformOrigin: "13px 11px" }}
          transition={
            animateMotion
              ? { duration: 2.4, delay: 0.28, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.35, ease: "easeOut" }
          }
        />
      </svg>
    </OutcomeEmblemFrame>
  );
}

export function BooksAppointmentsScene({ isActive, isDark = true }: SceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const animateMotion = isActive && !shouldReduceMotion;

  return (
    <OutcomeEmblemFrame isActive={isActive} isDark={isDark}>
      <svg
        className="w-6 h-6 sm:w-7 sm:h-7 stroke-current fill-none overflow-visible"
        viewBox="0 0 24 24"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Stage 1: Calendar pops up and settles cleanly */}
        <motion.g
          style={{ transformOrigin: "12px 13px" }}
          animate={
            animateMotion
              ? {
                  scale: [0.84, 1.04, 1, 1, 0.84],
                  y: [2.5, -0.6, 0, 0, 2.5],
                  opacity: [0.35, 1, 1, 1, 0.35],
                }
              : {
                  scale: 1,
                  y: 0,
                  opacity: isActive ? 1 : 0.6,
                }
          }
          transition={
            animateMotion
              ? {
                  duration: 4.4,
                  times: [0, 0.16, 0.24, 0.84, 1],
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.35, ease: "easeOut" }
          }
        >
          <rect x="3.5" y="4.5" width="17" height="16" rx="2.5" />
          <line x1="16" y1="2.5" x2="16" y2="5" />
          <line x1="8" y1="2.5" x2="8" y2="5" />
          <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" />
        </motion.g>

        {/* Stage 2: Checkmark draws in smoothly once the calendar lands */}
        <motion.path
          d="M9 15l2 2 4-4"
          style={{ transformOrigin: "12px 15px" }}
          animate={
            animateMotion
              ? {
                  pathLength: [0, 0, 1, 1, 0, 0],
                  opacity: [0, 0, 1, 1, 0, 0],
                  scale: [0.85, 0.85, 1, 1, 0.85, 0.85],
                }
              : {
                  pathLength: 1,
                  opacity: isActive ? 0.95 : 0.45,
                  scale: 1,
                }
          }
          transition={
            animateMotion
              ? {
                  duration: 4.4,
                  times: [0, 0.22, 0.42, 0.8, 0.9, 1],
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.35, ease: "easeOut" }
          }
        />
      </svg>
    </OutcomeEmblemFrame>
  );
}

export function QualifiesLeadsScene({ isActive, isDark = true }: SceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const animateMotion = isActive && !shouldReduceMotion;
  const cyanStroke = isDark ? "#0284C7" : "#7DD3FC";
  const amberStroke = isDark ? "#D97706" : "#FBBF24";

  const corners = [
    { d: "M3 7V4.5A1.5 1.5 0 0 1 4.5 3H7", dx: 1.4, dy: 1.4, stroke: cyanStroke },
    { d: "M17 3h2.5A1.5 1.5 0 0 1 21 4.5V7", dx: -1.4, dy: 1.4, stroke: amberStroke },
    { d: "M21 17v2.5A1.5 1.5 0 0 1 19.5 21H17", dx: -1.4, dy: -1.4, stroke: cyanStroke },
    { d: "M7 21H4.5A1.5 1.5 0 0 1 3 19.5V17", dx: 1.4, dy: -1.4, stroke: amberStroke },
  ];

  return (
    <OutcomeEmblemFrame isActive={isActive} isDark={isDark}>
      <svg
        className="w-6 h-6 sm:w-7 sm:h-7 stroke-current fill-none overflow-visible"
        viewBox="0 0 24 24"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Stage 1: Lead silhouette pops up and settles cleanly */}
        <motion.g
          style={{ transformOrigin: "12px 13px" }}
          animate={
            animateMotion
              ? {
                  scale: [0.84, 1.04, 1, 1, 0.84],
                  y: [2.2, -0.5, 0, 0, 2.2],
                  opacity: [0.35, 1, 1, 1, 0.35],
                }
              : {
                  scale: 1,
                  y: 0,
                  opacity: isActive ? 1 : 0.6,
                }
          }
          transition={
            animateMotion
              ? {
                  duration: 4.4,
                  times: [0, 0.16, 0.24, 0.84, 1],
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.35, ease: "easeOut" }
          }
        >
          <circle cx="12" cy="8.4" r="3.0" />
          <path d="M7.2 17.6c0-2.55 2.15-4.3 4.8-4.3s4.8 1.75 4.8 4.3" />
        </motion.g>

        {/* Stage 2: Colored qualification brackets lock cleanly onto the lead */}
        {corners.map((corner, i) => (
          <motion.path
            key={i}
            d={corner.d}
            stroke={corner.stroke}
            animate={
              animateMotion
                ? {
                    x: [0, 0, corner.dx, corner.dx, 0, 0],
                    y: [0, 0, corner.dy, corner.dy, 0, 0],
                    opacity: [0.25, 0.45, 0.98, 0.98, 0.3, 0.25],
                  }
                : {
                    x: 0,
                    y: 0,
                    opacity: isActive ? 0.85 : 0.4,
                  }
            }
            transition={
              animateMotion
                ? {
                    duration: 4.4,
                    times: [0, 0.22, 0.4, 0.8, 0.9, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.35, ease: "easeOut" }
            }
          />
        ))}
      </svg>
    </OutcomeEmblemFrame>
  );
}

export function AutomatesFollowupsScene({ isActive, isDark = true }: SceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const animateMotion = isActive && !shouldReduceMotion;
  const uid = useId().replace(/:/g, "");
  const barGradId = `followup-bar-${uid}`;
  const curve1GradId = `followup-c1-${uid}`;
  const curve2GradId = `followup-c2-${uid}`;
  const silverGlowId = `dot-silver-${uid}`;
  const cyanGlowId = `dot-cyan-${uid}`;
  const amberGlowId = `dot-amber-${uid}`;

  const loopDuration = 4.6;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-b from-[#FFFFFF] to-[#F4F6FA]"
          : "bg-[#080A10]"
      }`}
    >
      {/* Subtle ambient bloom behind the ascending flow */}
      <motion.div
        className="absolute inset-0"
        animate={
          animateMotion
            ? { opacity: [0.5, 0.9, 0.5] }
            : { opacity: isActive ? 0.8 : 0.35 }
        }
        transition={
          animateMotion
            ? { duration: loopDuration, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.5, ease: "easeOut" }
        }
        style={{
          background: isDark
            ? "radial-gradient(circle at 52% 45%, rgba(14, 165, 233, 0.08) 0%, rgba(148, 163, 184, 0.06) 38%, transparent 72%)"
            : "radial-gradient(circle at 52% 45%, rgba(148, 163, 184, 0.09) 0%, rgba(56, 189, 248, 0.05) 38%, transparent 72%)",
        }}
      />

      {/* Minimal Ascending Nodes & Crisp Hairline S-Curve Automation Stage */}
      <div
        className={`absolute inset-x-4 top-10 bottom-36 flex items-center justify-center transition-transform duration-500 motion-reduce:transition-none ${
          isActive ? "scale-100" : "scale-[0.72]"
        }`}
      >
        <svg
          className="w-full max-w-[236px] h-auto overflow-visible"
          viewBox="0 0 240 160"
          fill="none"
          shapeRendering="geometricPrecision"
        >
          <defs>
            <linearGradient id={barGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(15, 23, 42, 0.65)" : "rgba(241, 245, 249, 0.82)"}
              />
              <stop
                offset="55%"
                stopColor={isDark ? "rgba(100, 116, 139, 0.28)" : "rgba(148, 163, 184, 0.32)"}
              />
              <stop
                offset="100%"
                stopColor={isDark ? "rgba(100, 116, 139, 0)" : "rgba(148, 163, 184, 0)"}
              />
            </linearGradient>

            <linearGradient id={curve1GradId} x1="42" y1="126" x2="110" y2="80" gradientUnits="userSpaceOnUse">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(51, 65, 85, 0.5)" : "rgba(226, 232, 240, 0.55)"}
              />
              <stop
                offset="50%"
                stopColor={isDark ? "rgba(15, 23, 42, 0.85)" : "rgba(241, 245, 249, 0.9)"}
              />
              <stop
                offset="100%"
                stopColor={isDark ? "rgba(2, 132, 199, 0.95)" : "rgba(186, 230, 253, 0.95)"}
              />
            </linearGradient>

            <linearGradient id={curve2GradId} x1="110" y1="80" x2="174" y2="34" gradientUnits="userSpaceOnUse">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(2, 132, 199, 0.65)" : "rgba(186, 230, 253, 0.6)"}
              />
              <stop
                offset="50%"
                stopColor={isDark ? "rgba(51, 65, 85, 0.85)" : "rgba(241, 245, 249, 0.9)"}
              />
              <stop
                offset="100%"
                stopColor={isDark ? "rgba(217, 119, 6, 0.95)" : "rgba(253, 230, 138, 0.95)"}
              />
            </linearGradient>

            <radialGradient id={silverGlowId} cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(15, 23, 42, 0.25)" : "rgba(255, 255, 255, 0.9)"}
              />
              <stop
                offset="45%"
                stopColor={isDark ? "rgba(100, 116, 139, 0.14)" : "rgba(226, 232, 240, 0.25)"}
              />
              <stop offset="100%" stopColor="rgba(148, 163, 184, 0)" />
            </radialGradient>

            <radialGradient id={cyanGlowId} cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(2, 132, 199, 0.35)" : "rgba(224, 242, 254, 0.95)"}
              />
              <stop
                offset="45%"
                stopColor={isDark ? "rgba(14, 165, 233, 0.18)" : "rgba(56, 189, 248, 0.3)"}
              />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
            </radialGradient>

            <radialGradient id={amberGlowId} cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(217, 119, 6, 0.38)" : "rgba(254, 243, 199, 0.95)"}
              />
              <stop
                offset="45%"
                stopColor={isDark ? "rgba(245, 158, 11, 0.2)" : "rgba(245, 158, 11, 0.34)"}
              />
              <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
            </radialGradient>
          </defs>

          {/* Subtle static baseline wireframe so Card 04 never looks blank mid-loop */}
          <g opacity={isDark ? (isActive ? 0.22 : 0.36) : isActive ? 0.16 : 0.28}>
            <path
              d="M 42 126 C 84 126, 70 80, 110 80"
              stroke={isDark ? "rgba(15, 23, 42, 0.45)" : "rgba(226, 232, 240, 0.7)"}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M 110 80 C 152 80, 136 34, 174 34"
              stroke={isDark ? "rgba(15, 23, 42, 0.45)" : "rgba(226, 232, 240, 0.7)"}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="42" cy="126" r="2.2" fill={isDark ? "#334155" : "#E2E8F0"} />
            <circle cx="110" cy="80" r="2.2" fill={isDark ? "#0284C7" : "#7DD3FC"} />
            <circle cx="174" cy="34" r="2.2" fill={isDark ? "#D97706" : "#FBBF24"} />
          </g>

          {/* Razor-sharp S-curve connector 1: Step 1 -> Step 2 */}
          <motion.path
            d="M 42 126 C 84 126, 70 80, 110 80"
            stroke={`url(#${curve1GradId})`}
            strokeWidth="1.15"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            animate={
              animateMotion
                ? { pathLength: [0, 0, 1, 1, 1], opacity: [0, 0, 1, 1, 0] }
                : { pathLength: 1, opacity: isActive ? 0.85 : 0.3 }
            }
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.12, 0.3, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          />

          {/* Razor-sharp S-curve connector 2: Step 2 -> Step 3 */}
          <motion.path
            d="M 110 80 C 152 80, 136 34, 174 34"
            stroke={`url(#${curve2GradId})`}
            strokeWidth="1.15"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            animate={
              animateMotion
                ? { pathLength: [0, 0, 1, 1, 1], opacity: [0, 0, 1, 1, 0] }
                : { pathLength: 1, opacity: isActive ? 0.85 : 0.3 }
            }
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.4, 0.58, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          />

          {/* Step 1 */}
          <motion.g
            animate={
              animateMotion
                ? { opacity: [0, 1, 1, 0], scale: [0.88, 1, 1, 0.94] }
                : { opacity: isActive ? 1 : 0.45, scale: 1 }
            }
            style={{ transformOrigin: "42px 126px" }}
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.12, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          >
            <circle cx="42" cy="126" r="10" fill={`url(#${silverGlowId})`} />
            <circle cx="42" cy="126" r="2.6" fill={isDark ? "#0F172A" : "#E2E8F0"} />
            <circle cx="42" cy="126" r="1.15" fill={isDark ? "#64748B" : "#FFFFFF"} />
            <motion.rect
              x="52"
              y="125"
              width="46"
              height="2"
              rx="1"
              fill={`url(#${barGradId})`}
              style={{ transformOrigin: "52px 126px" }}
              animate={animateMotion ? { scaleX: [0, 1, 1, 0] } : { scaleX: 1 }}
              transition={
                animateMotion
                  ? {
                      duration: loopDuration,
                      times: [0, 0.14, 0.88, 1],
                      repeat: Infinity,
                      ease: "easeOut",
                    }
                  : { duration: 0.35, ease: "easeOut" }
              }
            />
          </motion.g>

          {/* Step 2 */}
          <motion.g
            animate={
              animateMotion
                ? { opacity: [0, 0, 1, 1, 0], scale: [0.88, 0.88, 1, 1, 0.94] }
                : { opacity: isActive ? 1 : 0.45, scale: 1 }
            }
            style={{ transformOrigin: "110px 80px" }}
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.28, 0.4, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          >
            <circle cx="110" cy="80" r="10" fill={`url(#${cyanGlowId})`} />
            <circle cx="110" cy="80" r="2.6" fill={isDark ? "#0284C7" : "#7DD3FC"} />
            <circle cx="110" cy="80" r="1.15" fill={isDark ? "#E0F2FE" : "#FFFFFF"} />
            <motion.rect
              x="120"
              y="79"
              width="46"
              height="2"
              rx="1"
              fill={`url(#${barGradId})`}
              style={{ transformOrigin: "120px 80px" }}
              animate={animateMotion ? { scaleX: [0, 0, 1, 1, 0] } : { scaleX: 1 }}
              transition={
                animateMotion
                  ? {
                      duration: loopDuration,
                      times: [0, 0.3, 0.44, 0.88, 1],
                      repeat: Infinity,
                      ease: "easeOut",
                    }
                  : { duration: 0.35, ease: "easeOut" }
              }
            />
          </motion.g>

          {/* Step 3 */}
          <motion.g
            animate={
              animateMotion
                ? { opacity: [0, 0, 1, 1, 0], scale: [0.88, 0.88, 1, 1, 0.94] }
                : { opacity: isActive ? 1 : 0.45, scale: 1 }
            }
            style={{ transformOrigin: "174px 34px" }}
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.56, 0.68, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          >
            <circle cx="174" cy="34" r="11" fill={`url(#${amberGlowId})`} />
            <circle cx="174" cy="34" r="2.7" fill={isDark ? "#D97706" : "#FBBF24"} />
            <circle cx="174" cy="34" r="1.15" fill={isDark ? "#FEF3C7" : "#FFFBEB"} />
            <motion.rect
              x="184"
              y="33"
              width="46"
              height="2"
              rx="1"
              fill={`url(#${barGradId})`}
              style={{ transformOrigin: "184px 34px" }}
              animate={animateMotion ? { scaleX: [0, 0, 1, 1, 0] } : { scaleX: 1 }}
              transition={
                animateMotion
                  ? {
                      duration: loopDuration,
                      times: [0, 0.58, 0.72, 0.88, 1],
                      repeat: Infinity,
                      ease: "easeOut",
                    }
                  : { duration: 0.35, ease: "easeOut" }
              }
            />
          </motion.g>
        </svg>
      </div>
    </div>
  );
}

const INSIGHT_BARS = [
  { x: 34, height: 38, start: 0.0, end: 0.16 },
  { x: 68, height: 52, start: 0.06, end: 0.22 },
  { x: 102, height: 68, start: 0.12, end: 0.28 },
  { x: 136, height: 86, start: 0.18, end: 0.34 },
  { x: 170, height: 108, start: 0.24, end: 0.40 },
];

export function ProvidesInsightsScene({ isActive, isDark = true }: SceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const animateMotion = isActive && !shouldReduceMotion;
  const uid = useId().replace(/:/g, "");
  const barFillId = `insight-bar-${uid}`;
  const trendGradId = `insight-trend-${uid}`;
  const cyanGlowId = `insight-cyan-${uid}`;
  const amberGlowId = `insight-amber-${uid}`;

  const loopDuration = 4.6;
  const baseLineY = 148;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-b from-[#FFFFFF] to-[#F4F6FA]"
          : "bg-[#080A10]"
      }`}
    >
      {/* Subtle ambient bloom behind the analytics visual */}
      <motion.div
        className="absolute inset-0"
        animate={
          animateMotion
            ? { opacity: [0.5, 0.9, 0.5] }
            : { opacity: isActive ? 0.8 : 0.35 }
        }
        transition={
          animateMotion
            ? { duration: loopDuration, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.5, ease: "easeOut" }
        }
        style={{
          background: isDark
            ? "radial-gradient(circle at 55% 44%, rgba(14, 165, 233, 0.08) 0%, rgba(148, 163, 184, 0.06) 38%, transparent 72%)"
            : "radial-gradient(circle at 55% 44%, rgba(148, 163, 184, 0.09) 0%, rgba(56, 189, 248, 0.05) 38%, transparent 72%)",
        }}
      />

      {/* Minimal Glass Columns & Upward Trend Line */}
      <div
        className={`absolute inset-x-4 top-10 bottom-36 flex items-center justify-center transition-transform duration-500 motion-reduce:transition-none ${
          isActive ? "scale-100" : "scale-[0.72]"
        }`}
      >
        <svg
          className="w-full max-w-[228px] h-auto overflow-visible"
          viewBox="0 0 220 165"
          fill="none"
          shapeRendering="geometricPrecision"
        >
          <defs>
            <linearGradient id={barFillId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(15, 23, 42, 0.09)" : "rgba(248, 250, 252, 0.34)"}
              />
              <stop
                offset="55%"
                stopColor={isDark ? "rgba(15, 23, 42, 0.045)" : "rgba(226, 232, 240, 0.16)"}
              />
              <stop
                offset="100%"
                stopColor={isDark ? "rgba(15, 23, 42, 0.02)" : "rgba(226, 232, 240, 0.06)"}
              />
            </linearGradient>

            <linearGradient
              id={trendGradId}
              x1="36"
              y1="94"
              x2="177"
              y2="20"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(51, 65, 85, 0.45)" : "rgba(226, 232, 240, 0.28)"}
              />
              <stop
                offset="50%"
                stopColor={isDark ? "rgba(2, 132, 199, 0.9)" : "rgba(186, 230, 253, 0.88)"}
              />
              <stop
                offset="100%"
                stopColor={isDark ? "rgba(217, 119, 6, 0.95)" : "rgba(253, 230, 138, 0.96)"}
              />
            </linearGradient>

            <radialGradient id={cyanGlowId} cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(2, 132, 199, 0.35)" : "rgba(224, 242, 254, 0.95)"}
              />
              <stop
                offset="45%"
                stopColor={isDark ? "rgba(14, 165, 233, 0.16)" : "rgba(56, 189, 248, 0.32)"}
              />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
            </radialGradient>

            <radialGradient id={amberGlowId} cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isDark ? "rgba(217, 119, 6, 0.38)" : "rgba(254, 243, 199, 0.95)"}
              />
              <stop
                offset="45%"
                stopColor={isDark ? "rgba(245, 158, 11, 0.18)" : "rgba(245, 158, 11, 0.36)"}
              />
              <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
            </radialGradient>
          </defs>

          {/* Subtle static baseline wireframe so Card 05 stays grounded mid-loop */}
          <g opacity={isDark ? (isActive ? 0.2 : 0.34) : isActive ? 0.32 : 0.48}>
            {INSIGHT_BARS.map((bar, idx) => (
              <rect
                key={`base-${idx}`}
                x={bar.x}
                y={baseLineY - bar.height}
                width={15}
                height={bar.height}
                rx={2.5}
                fill={isDark ? "rgba(15, 23, 42, 0.03)" : "rgba(248, 250, 252, 0.08)"}
                stroke={isDark ? "rgba(15, 23, 42, 0.25)" : "rgba(226, 232, 240, 0.55)"}
                strokeWidth="0.75"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path
              d="M 36 94 C 82 88, 132 62, 177 20"
              stroke={isDark ? "rgba(15, 23, 42, 0.32)" : "rgba(226, 232, 240, 0.55)"}
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
          </g>

          {/* Five ascending glass hairline columns */}
          {INSIGHT_BARS.map((bar, idx) => {
            const topY = baseLineY - bar.height;
            return (
              <motion.rect
                key={idx}
                x={bar.x}
                y={topY}
                width={15}
                height={bar.height}
                rx={2.5}
                fill={`url(#${barFillId})`}
                stroke={isDark ? "rgba(15, 23, 42, 0.28)" : "rgba(241, 245, 249, 0.62)"}
                strokeWidth="0.85"
                vectorEffect="non-scaling-stroke"
                style={{ transformOrigin: `${bar.x + 7.5}px ${baseLineY}px` }}
                animate={
                  animateMotion
                    ? { scaleY: [0, 0, 1, 1, 0], opacity: [0, 0, 1, 1, 0] }
                    : { scaleY: 1, opacity: isActive ? 1 : 0.45 }
                }
                transition={
                  animateMotion
                    ? {
                        duration: loopDuration,
                        times: [0, bar.start, bar.end, 0.88, 1],
                        repeat: Infinity,
                        ease: "easeOut",
                      }
                    : { duration: 0.4, ease: "easeOut" }
                }
              />
            );
          })}

          {/* Upward curved trend line */}
          <motion.path
            d="M 36 94 C 82 88, 132 62, 177 20"
            stroke={`url(#${trendGradId})`}
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            animate={
              animateMotion
                ? { pathLength: [0, 0, 1, 1, 1], opacity: [0, 0, 1, 1, 0] }
                : { pathLength: 1, opacity: isActive ? 0.9 : 0.35 }
            }
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.22, 0.56, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          />

          {/* Midpoint icy-cyan pinpoint dot */}
          <motion.g
            animate={
              animateMotion
                ? { opacity: [0, 0, 1, 1, 0], scale: [0.8, 0.8, 1, 1, 0.9] }
                : { opacity: isActive ? 1 : 0.4, scale: 1 }
            }
            style={{ transformOrigin: "106.9px 70.5px" }}
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.36, 0.46, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          >
            <circle cx="106.9" cy="70.5" r="10" fill={`url(#${cyanGlowId})`} />
            <circle cx="106.9" cy="70.5" r="2.6" fill={isDark ? "#0284C7" : "#7DD3FC"} />
            <circle cx="106.9" cy="70.5" r="1.15" fill={isDark ? "#E0F2FE" : "#FFFFFF"} />
          </motion.g>

          {/* Peak warm-amber pinpoint dot */}
          <motion.g
            animate={
              animateMotion
                ? { opacity: [0, 0, 1, 1, 0], scale: [0.8, 0.8, 1, 1, 0.9] }
                : { opacity: isActive ? 1 : 0.4, scale: 1 }
            }
            style={{ transformOrigin: "177px 20px" }}
            transition={
              animateMotion
                ? {
                    duration: loopDuration,
                    times: [0, 0.5, 0.6, 0.88, 1],
                    repeat: Infinity,
                    ease: "easeOut",
                  }
                : { duration: 0.4, ease: "easeOut" }
            }
          >
            <circle cx="177" cy="20" r="11" fill={`url(#${amberGlowId})`} />
            <circle cx="177" cy="20" r="2.75" fill={isDark ? "#D97706" : "#FBBF24"} />
            <circle cx="177" cy="20" r="1.15" fill={isDark ? "#FEF3C7" : "#FFFBEB"} />
          </motion.g>
        </svg>
      </div>
    </div>
  );
}
