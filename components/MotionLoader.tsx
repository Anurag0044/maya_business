"use client";

import React, { useState, useEffect, useRef, useCallback, useId } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { PATH_M, PATH_AYA } from "./MayaBrand";
import { usePageLoad } from "@/context/PageLoadContext";

interface MotionLoaderProps {
  onComplete?: () => void;
  minDurationMs?: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function MotionLoader({
  onComplete,
  minDurationMs = 1550,
}: MotionLoaderProps) {
  const [isVisible, setIsVisible] = useState(true);
  const { setPageReady } = usePageLoad();
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCompleteRef = useRef(onComplete);
  const finishedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const handleFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsVisible(false);
    setPageReady(true);
    onCompleteRef.current?.();
  }, [setPageReady]);

  // Guarantee page readiness is restored if MotionLoader unmounts before completing
  useEffect(() => {
    return () => {
      if (!finishedRef.current) {
        setPageReady(true);
      }
    };
  }, [setPageReady]);

  useEffect(() => {
    if (finishedRef.current) return;

    if (shouldReduceMotion) {
      handleFinish();
      return;
    }

    setPageReady(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        if (e.key === " ") e.preventDefault();
        handleFinish();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    timerRef.current = setTimeout(handleFinish, minDurationMs);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [minDurationMs, shouldReduceMotion, handleFinish, setPageReady]);

  const progressSec = Math.max(0.65, (minDurationMs - 160) / 1000);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="maya-minimal-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading MAYA Business"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.46, ease: EASE_IN_OUT_SMOOTH },
          }}
          onClick={handleFinish}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060709] select-none cursor-pointer overflow-hidden"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleFinish();
            }}
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[110] focus:px-3.5 focus:py-1.5 focus:rounded-full focus:bg-white focus:text-[#0B0F17] focus:text-xs focus:font-medium focus:outline-none focus:ring-2 focus:ring-white/80"
          >
            Skip loading animation
          </button>

          {/* Whisper-soft radial depth vignette (Linear / Apple focal halo) */}
          <motion.div
            aria-hidden="true"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, scale: 1.04 }
            }
            transition={{ duration: shouldReduceMotion ? 0 : 0.7, ease: EASE_OUT_EXPO }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(460px 260px at 50% 48%, rgba(255,255,255,0.045) 0%, rgba(148,163,184,0.02) 44%, transparent 74%)",
            }}
          />

          {/* Centered Architectural Lockup */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    y: -6,
                    scale: 0.985,
                    transition: { duration: 0.36, ease: EASE_IN_OUT_SMOOTH },
                  }
            }
            transition={{ duration: shouldReduceMotion ? 0 : 0.48, ease: EASE_OUT_EXPO }}
            className="relative z-10 flex flex-col items-center justify-center gap-4 sm:gap-4.5"
          >
            {/* 1. Brushed Titanium Arcs Joining Seamlessly (Own Full-Canvas SVGs so Zero Clipping or Tear) */}
            <motion.div
              animate={{ scale: [1, 1.018, 1] }}
              transition={{
                duration: 0.44,
                delay: 0.74,
                ease: EASE_IN_OUT_SMOOTH,
              }}
              className="relative h-12 sm:h-14 md:h-16 aspect-[460/350] flex items-center justify-center"
              aria-hidden="true"
            >
              {/* Left Blade Arc: rises cleanly UP from bottom */}
              <motion.div
                initial={{ x: -6, y: 28, scale: 0.95, opacity: 0 }}
                animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.84, delay: 0.04, ease: EASE_OUT_EXPO }}
                className="w-full h-full will-change-transform"
              >
                <svg
                  viewBox="25 80 460 350"
                  className="w-full h-full block"
                  shapeRendering="geometricPrecision"
                >
                  <defs>
                    <linearGradient
                      id={`loader-blade-${uid}`}
                      x1="0%"
                      y1="100%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#64748B" />
                      <stop offset="35%" stopColor="#E2E8F0" />
                      <stop offset="70%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#CBD5E1" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 29 427 L 144 373 L 361 85 Q 215 245 29 427 Z"
                    fill={`url(#loader-blade-${uid})`}
                  />
                  <motion.line
                    x1="144"
                    y1="373"
                    x2="361"
                    y2="85"
                    stroke="rgba(255,255,255,0.95)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: [0, 0.95, 0.36] }}
                    transition={{
                      pathLength: { duration: 0.56, delay: 0.44, ease: EASE_OUT_EXPO },
                      opacity: { duration: 0.72, delay: 0.44, times: [0, 0.45, 1] },
                    }}
                  />
                </svg>
              </motion.div>

              {/* Right '^' Chevron Arc: glides cleanly DOWN from top (unified solid backing prevents any split seam) */}
              <motion.div
                initial={{ x: 4, y: -28, scale: 0.95, opacity: 0 }}
                animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.84, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="absolute inset-0 w-full h-full will-change-transform"
              >
                <svg
                  viewBox="25 80 460 350"
                  className="w-full h-full block"
                  shapeRendering="geometricPrecision"
                >
                  <defs>
                    <linearGradient
                      id={`loader-chev-l-${uid}`}
                      x1="0%"
                      y1="100%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#475569" />
                      <stop offset="50%" stopColor="#E2E8F0" />
                      <stop offset="100%" stopColor="#FFFFFF" />
                    </linearGradient>

                    <linearGradient
                      id={`loader-chev-r-${uid}`}
                      x1="0%"
                      y1="100%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="45%" stopColor="#CBD5E1" />
                      <stop offset="100%" stopColor="#334155" />
                    </linearGradient>
                  </defs>
                  {/* Solid continuous backing guarantees zero subpixel AA gap down center ridge */}
                  <path
                    d="M 184 388 L 328 214 L 482 420 L 328 259 Z"
                    fill="#E2E8F0"
                  />
                  <path
                    d="M 184 388 L 328 214 L 328 259 Z"
                    fill={`url(#loader-chev-l-${uid})`}
                  />
                  <path
                    d="M 328 214 L 482 420 L 328 259 Z"
                    fill={`url(#loader-chev-r-${uid})`}
                  />
                  <motion.line
                    x1="328"
                    y1="214"
                    x2="328"
                    y2="259"
                    stroke="rgba(255,255,255,1)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: [0, 1, 0.5] }}
                    transition={{
                      pathLength: { duration: 0.44, delay: 0.48, ease: EASE_OUT_EXPO },
                      opacity: { duration: 0.65, delay: 0.48, times: [0, 0.45, 1] },
                    }}
                  />
                </svg>
              </motion.div>
            </motion.div>

            {/* 2. Signature MAYA Wordmark (Reveals cleanly as the two arcs unite) */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.54, ease: EASE_OUT_EXPO }}
              className="relative flex items-center justify-center"
            >
              <svg
                viewBox="58 45 2165 370"
                className="h-4.5 sm:h-[20px] md:h-[22px] w-auto"
                shapeRendering="geometricPrecision"
                role="img"
                aria-label="MAYA"
              >
                <defs>
                  <linearGradient
                    id={`loader-text-${uid}`}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="55%" stopColor="#F8FAFC" />
                    <stop offset="100%" stopColor="#CBD5E1" />
                  </linearGradient>
                </defs>
                <path
                  d={PATH_M}
                  fill={`url(#loader-text-${uid})`}
                  fillRule="evenodd"
                />
                <path
                  d={PATH_AYA}
                  fill={`url(#loader-text-${uid})`}
                  fillRule="evenodd"
                />
              </svg>
            </motion.div>

            {/* 3. Stripe / Linear Left-to-Right Luminous Hairline Track */}
            <div className="relative w-28 sm:w-32 h-[1.5px] bg-white/[0.08] rounded-full overflow-hidden mt-0.5">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: progressSec,
                  delay: 0.08,
                  ease: EASE_IN_OUT_SMOOTH,
                }}
                style={{ transformOrigin: "0% 50%" }}
                className="w-full h-full rounded-full bg-gradient-to-r from-white/20 via-white/80 to-white"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
