"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import MayaBrand from "./MayaBrand";
import ThemeToggle from "./ThemeToggle";
import { usePageLoad } from "@/context/PageLoadContext";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Product", href: "#maya-receptionist" },
  { label: "Documents", href: "/docs" },
  { label: "Pricing", href: "#maya-agent-showcase" },
  { label: "Resources", href: "#outcomes" },
];

export default function Navbar() {
  const { isPageReady } = usePageLoad();
  const shouldReduceMotion = useReducedMotion();
  const [activeItem, setActiveItem] = useState<string>("#maya-receptionist");
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync active item with hash on mount and hashchange
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (NAV_ITEMS.some((item) => item.href === hash)) {
        setActiveItem(hash);
      }
    };
    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Track scroll position to transition backdrop when scrolling down
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const currentSelection = hoveredItem || activeItem;

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setActiveItem(href);
    setMobileMenuOpen(false);
    if (href.startsWith("#")) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
        window.history.replaceState(null, "", href);
      }
    }
  };

  return (
    <motion.header
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
      animate={
        isPageReady || shouldReduceMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: -10 }
      }
      transition={{ duration: shouldReduceMotion ? 0 : 0.75, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 inset-x-0 z-50 px-4 sm:px-10 lg:px-14 transition-all duration-300 ${
        isScrolled || mobileMenuOpen
          ? "py-2.5 sm:py-3 bg-[#060709]/88 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
          : "py-3 sm:py-4 bg-transparent border-b border-white/[0.035]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 min-w-0">
        {/* Brand Identity: Authentic Precision Vector Lockup */}
        <MayaBrand />

        {/* Navigation Links: Disciplined True Center Alignment with Minimalist Motion Pill */}
        <nav
          className="absolute left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-1"
          onMouseLeave={() => setHoveredItem(null)}
          role="navigation"
          aria-label="Main Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isSelected = currentSelection === item.href && item.label === (NAV_ITEMS.find((n) => n.href === currentSelection)?.label ?? item.label);

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                onMouseEnter={() => setHoveredItem(item.href)}
                onFocus={() => setHoveredItem(item.href)}
                onBlur={() => setHoveredItem(null)}
                className="relative px-3.5 py-1.5 rounded-full text-[13px] tracking-[0.01em] select-none transition-colors duration-300 outline-none focus-visible:ring-1 focus-visible:ring-white/40 whitespace-nowrap"
              >
                {isSelected && (
                  <motion.div
                    layoutId="navbarFloatingPill"
                    className="absolute inset-0 rounded-full bg-white/[0.065] pointer-events-none"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 85,
                            damping: 17,
                            mass: 0.9,
                          }
                    }
                  />
                )}

                <span
                  className={`relative z-10 transition-colors duration-400 ease-out ${
                    isSelected
                      ? "text-white font-medium"
                      : "text-[#9ca3af] hover:text-[#e5e7eb] font-normal"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Header Actions: Theme Switcher, Sign In CTA & Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3.5 text-[13px] shrink-0">
          <ThemeToggle />

          <Link
            href="/login"
            className="group relative inline-flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2 rounded-full bg-white text-black font-medium text-[11.5px] sm:text-[12.5px] hover:bg-neutral-100 active:scale-[0.98] transition-all duration-300 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-white/80 whitespace-nowrap shrink-0"
          >
            <span>Sign in</span>
            <span
              aria-hidden="true"
              className="text-[12px] sm:text-[13px] leading-none transition-transform duration-300 ease-out group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden w-8.5 h-8.5 rounded-full border border-white/12 bg-[#0b0d11]/80 text-white/90 hover:text-white hover:border-white/25 flex items-center justify-center transition-colors outline-none focus-visible:ring-1 focus-visible:ring-white/60 shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Mobile Navigation"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden pt-3 pb-2 border-t border-white/[0.08] mt-2.5 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={`mobile-${item.label}`}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="px-3 py-2.5 rounded-xl text-[13px] font-normal text-[#cbd5e1] hover:text-white hover:bg-white/[0.05] transition-colors outline-none focus-visible:ring-1 focus-visible:ring-white/50"
              >
                {item.label}
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
