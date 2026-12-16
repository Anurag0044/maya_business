"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePageLoad } from "@/context/PageLoadContext";

interface MetricConfig {
  value: string;
  label: string;
  tokens: (
    | { type: "digit"; sequence: string[]; staggerOffset?: number }
    | { type: "static"; text: string }
  )[];
}

const STATS: MetricConfig[] = [
  {
    value: "3×",
    label: "More conversions",
    tokens: [
      { type: "digit", sequence: ["0", "1", "2", "3"] },
      { type: "static", text: "×" },
    ],
  },
  {
    value: "70%",
    label: "Less manual work",
    tokens: [
      { type: "digit", sequence: ["0", "1", "2", "3", "4", "5", "6", "7"] },
      { type: "digit", sequence: ["4", "5", "6", "7", "8", "9", "0"], staggerOffset: 0.08 },
      { type: "static", text: "%" },
    ],
  },
  {
    value: "24/7",
    label: "Always on",
    tokens: [
      { type: "digit", sequence: ["0", "1", "2"] },
      { type: "digit", sequence: ["0", "1", "2", "3", "4"], staggerOffset: 0.06 },
      { type: "static", text: "/" },
      { type: "digit", sequence: ["2", "3", "4", "5", "6", "7"], staggerOffset: 0.12 },
    ],
  },
];

function DigitReel({
  sequence,
  isReady,
  delay,
  duration,
}: {
  sequence: string[];
  isReady: boolean;
  delay: number;
  duration: number;
}) {
  const count = sequence.length;
  const endOffset = count > 1 ? `-${((count - 1) / count) * 100}%` : "0%";

  return (
    <span
      className="relative inline-block h-[1.08em] overflow-hidden align-baseline"
      style={{
        maskImage:
          "linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)",
      }}
    >
      <motion.span
        className="flex flex-col will-change-transform"
        initial={{ y: "0%" }}
        animate={isReady ? { y: endOffset } : { y: "0%" }}
        transition={{
          duration,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {sequence.map((digit, i) => (
          <span
            key={`${digit}-${i}`}
            className="h-[1.08em] leading-[1.08] flex items-center justify-center"
          >
            {digit}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export default function Metrics() {
  const { isPageReady } = usePageLoad();
  const shouldReduceMotion = useReducedMotion();
  const isReady = isPageReady || Boolean(shouldReduceMotion);

  return (
    <div className="flex flex-wrap items-center gap-y-3 pt-1">
      {STATS.map((stat, idx) => {
        const baseDelay = 0.32 + idx * 0.12;
        const reelDuration = 1.15 + idx * 0.08;

        return (
          <div key={stat.value} className="flex items-center">
            <div className="flex flex-col">
              <span className="text-[clamp(1.5rem,2.1vw,2.15rem)] font-light tracking-[-0.02em] text-white leading-[1.08] mb-1.5 tabular-nums">
                {shouldReduceMotion ? (
                  stat.value
                ) : (
                  <>
                    <span className="sr-only">{stat.value}</span>
                    <span aria-hidden="true" className="inline-flex items-baseline">
                      {stat.tokens.map((token, tIdx) =>
                        token.type === "digit" ? (
                          <DigitReel
                            key={tIdx}
                            sequence={token.sequence}
                            isReady={isReady}
                            delay={baseDelay + (token.staggerOffset ?? 0)}
                            duration={reelDuration}
                          />
                        ) : (
                          <motion.span
                            key={tIdx}
                            initial={{ opacity: 0.35 }}
                            animate={isReady ? { opacity: 1 } : { opacity: 0.35 }}
                            transition={{
                              duration: 0.65,
                              delay: baseDelay + 0.15,
                              ease: "easeOut",
                            }}
                            className="inline-flex items-center h-[1.08em] leading-[1.08]"
                          >
                            {token.text}
                          </motion.span>
                        )
                      )}
                    </span>
                  </>
                )}
              </span>

              <motion.span
                initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.65,
                  delay: shouldReduceMotion ? 0 : baseDelay + 0.12,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="text-[13px] sm:text-[14px] lg:text-[14.5px] text-[#8e95a5] font-normal leading-tight"
              >
                {stat.label}
              </motion.span>
            </div>

            {/* Thin vertical hairline divider */}
            {idx < STATS.length - 1 && (
              <motion.div
                initial={shouldReduceMotion ? false : { scaleY: 0, opacity: 0 }}
                animate={isReady ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.6,
                  delay: shouldReduceMotion ? 0 : baseDelay + 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: "50% 50%" }}
                className="h-7 sm:h-8 lg:h-8.5 w-[1px] bg-white/[0.12] mx-3.5 sm:mx-6 lg:mx-7"
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
