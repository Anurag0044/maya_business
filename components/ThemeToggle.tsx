"use client";

import React, { useState, useEffect, useId, useCallback } from "react";
import { useTheme } from "@/context/ThemeContext";

interface ThemeToggleProps {
  className?: string;
  surface?: "auto" | "dark" | "light";
}

export default function ThemeToggle({
  className = "",
  surface = "auto",
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const rawId = useId();
  const uniqueId = rawId.replace(/:/g, "");
  const maskId = `clean-eclipse-${uniqueId}`;

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDay = mounted ? theme === "light" : false;
  const isLightSurface =
    surface === "light" || (surface === "auto" && isDay);

  const handleToggle = useCallback(() => {
    toggleTheme();
  }, [toggleTheme]);

  // Keyboard shortcut: Press 'T' to toggle mode cleanly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "t" || e.key === "T") {
        const active = document.activeElement;
        const isInput =
          active instanceof HTMLInputElement ||
          active instanceof HTMLTextAreaElement ||
          active instanceof HTMLSelectElement ||
          (active as HTMLElement | null)?.isContentEditable;
        if (!isInput) {
          handleToggle();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleToggle]);

  return (
    <div data-theme-own-transition className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isDay ? "Switch to Night mode" : "Switch to Day mode"}
        title={isDay ? "Switch to Night mode (T)" : "Switch to Day mode (T)"}
        className={`group relative w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer select-none outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:ring-1 ${
          isLightSurface
            ? "text-slate-600 hover:text-[#0B0F17] hover:bg-slate-900/[0.06] focus-visible:ring-slate-400"
            : "text-white/75 hover:text-white hover:bg-white/[0.08] focus-visible:ring-white/40"
        }`}
      >
        <div className="relative w-4 h-4 flex items-center justify-center">
          {/* Night Mode: Minimal Crescent Moon */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className={`w-full h-full transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity ${
              isDay
                ? "opacity-0 scale-75 rotate-45 pointer-events-none absolute"
                : "opacity-100 scale-100 rotate-0"
            }`}
            aria-hidden="true"
          >
            <mask id={maskId}>
              <rect x="0" y="0" width="24" height="24" fill="white" />
              <circle
                cx="12"
                cy="12"
                r="4.7"
                fill="black"
                style={{
                  transform: "translate(4.6px, -4.6px)",
                }}
              />
            </mask>
            <circle
              cx="12"
              cy="12"
              r="5.2"
              mask={`url(#${maskId})`}
              fill="currentColor"
            />
          </svg>

          {/* Light Mode: Crisp Minimal Sun */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            className={`w-full h-full transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity ${
              isDay
                ? "opacity-100 scale-100 rotate-0"
                : "opacity-0 scale-75 -rotate-45 pointer-events-none absolute"
            }`}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3.6" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" transform="rotate(45 12 12)" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" transform="rotate(90 12 12)" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" transform="rotate(135 12 12)" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" transform="rotate(180 12 12)" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" transform="rotate(225 12 12)" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" transform="rotate(270 12 12)" />
            <line x1="12" y1="2.8" x2="12" y2="4.6" transform="rotate(315 12 12)" />
          </svg>
        </div>
      </button>
    </div>
  );
}
