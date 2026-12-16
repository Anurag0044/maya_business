"use client";

import React from "react";
import { useTheme } from "@/context/ThemeContext";
import MayaWordmark from "./MayaWordmark";

export default function Footer() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <footer
      className={`relative z-10 border-t transition-colors duration-300 ${
        isDark
          ? "border-white/[0.07] bg-[#060709]"
          : "border-slate-200/80 bg-[#FFFFFF]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px]">
        <MayaWordmark
          className={`h-3 w-auto ${
            isDark ? "text-white/85" : "text-[#0B0F17]"
          }`}
        />

        <span
          suppressHydrationWarning
          className={`text-[11.5px] ${isDark ? "text-[#8E95A5]" : "text-[#64748B]"}`}
        >
          © {new Date().getFullYear()} MAYA Business
        </span>
      </div>
    </footer>
  );
}
