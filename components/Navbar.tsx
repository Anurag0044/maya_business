"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion, LayoutGroup } from "framer-motion";
import { Menu, X, ArrowUpRight, ChevronDown } from "lucide-react";
import MayaBrand from "./MayaBrand";
import ThemeToggle from "./ThemeToggle";
import { usePageLoad } from "@/context/PageLoadContext";
import { useTheme } from "@/context/ThemeContext";

interface NavItem {
  label: string;
  href: string;
  isStatic?: boolean;
}

const PRODUCT_ITEMS: NavItem[] = [
  { label: "MAYA Voice Receptionist", href: "/#maya-receptionist" },
  { label: "Frontdesk", href: "/#workspace-showcase" },
  { label: "MAYA Agent", href: "/#maya-agent-showcase" },
];

const NAV_ITEMS: NavItem[] = [
  { label: "Product", href: "/#maya-receptionist" },
  { label: "Documents", href: "#documents", isStatic: true },
  { label: "Pricing", href: "/#maya-agent-showcase" },
  { label: "Resources", href: "/#outcomes" },
  { label: "About Us", href: "/about" },
];

export default function Navbar() {
  const { isPageReady } = usePageLoad();
  const { theme } = useTheme();
  const pathname = usePathname();
  const isLight = theme === "light";
  const shouldReduceMotion = useReducedMotion();
  const productDropdownRef = useRef<HTMLDivElement>(null);
  const navLayoutId = useId();
  const [activeItem, setActiveItem] = useState<string>(() => {
    if (pathname === "/about") return "/about";
    if (pathname === "/") return "/#maya-receptionist";
    return "";
  });
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productMenuOpen, setProductMenuOpen] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [mobileProductOpen, setMobileProductOpen] = useState(false);

  // Sync active item with route and hash
  useEffect(() => {
    const syncActive = () => {
      if (pathname === "/about") {
        setActiveItem("/about");
        return;
      }
      if (pathname !== "/") {
        setActiveItem("");
        return;
      }
      const fullHash = window.location.hash ? `/${window.location.hash}` : "/#maya-receptionist";
      if (NAV_ITEMS.some((item) => item.href === fullHash)) {
        setActiveItem(fullHash);
      } else {
        setActiveItem("/#maya-receptionist");
      }
    };
    syncActive();
    window.addEventListener("hashchange", syncActive);
    return () => window.removeEventListener("hashchange", syncActive);
  }, [pathname]);

  // Track scroll position to transition backdrop when scrolling down
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 20);
      setIsPastHero(y >= Math.max(240, window.innerHeight - 96));
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // Close mobile menu and product dropdown on Escape or outside click
  useEffect(() => {
    if (!mobileMenuOpen && !productMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setProductMenuOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (
        productMenuOpen &&
        productDropdownRef.current &&
        !productDropdownRef.current.contains(e.target as Node)
      ) {
        setProductMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [mobileMenuOpen, productMenuOpen]);

  const currentSelection = hoveredItem || activeItem;
  const hasDarkHero = pathname === "/";
  const isLightBar = isLight && (!hasDarkHero || isPastHero || mobileMenuOpen);
  const skipEntrance = Boolean(shouldReduceMotion) || pathname !== "/";

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setActiveItem(href);
    setMobileMenuOpen(false);
    if (href.startsWith("/#")) {
      const hash = href.slice(1);
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
        window.history.replaceState(null, "", hash);
      }
    }
  };

  return (
    <motion.header
      initial={skipEntrance ? false : { opacity: 0, y: -10 }}
      animate={
        isPageReady || skipEntrance
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: -10 }
      }
      transition={{ duration: skipEntrance ? 0 : 0.75, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 inset-x-0 z-50 px-4 sm:px-10 lg:px-14 transition-[padding,background-color,border-color,box-shadow] duration-300 ${
        isScrolled || mobileMenuOpen
          ? isLightBar
            ? "py-2.5 sm:py-3 bg-white/88 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_8px_32px_rgba(15,23,42,0.06)]"
            : "py-2.5 sm:py-3 bg-[#060709]/88 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
          : isLightBar
            ? "py-3 sm:py-4 bg-white/75 backdrop-blur-xl border-b border-slate-200/60"
            : "py-3 sm:py-4 bg-transparent border-b border-white/[0.035]"
      }`}
    >
      <div className="flex items-center justify-between gap-4 min-w-0">
        {/* Brand Identity: Authentic Precision Vector Lockup */}
        <MayaBrand
          surface={isLightBar ? "light" : "dark"}
          animated={pathname === "/"}
        />

        {/* Navigation Links + Apple-Minimal Contact Pill: Centered Architectural Capsule */}
        <nav
          className={`hidden xl:flex min-[1360px]:absolute min-[1360px]:left-1/2 min-[1360px]:-translate-x-1/2 items-center p-1 rounded-full border backdrop-blur-2xl transition-colors duration-300 ${
            isLightBar
              ? "border-slate-200/90 bg-slate-100/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(15,23,42,0.06)]"
              : "border-white/[0.08] bg-[#0b0d12]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.22)]"
          }`}
          onMouseLeave={() => setHoveredItem(null)}
          role="navigation"
          aria-label="Main Navigation"
        >
          <LayoutGroup id={navLayoutId}>
            <div className="flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isSelected = currentSelection === item.href && item.label === (NAV_ITEMS.find((n) => n.href === currentSelection)?.label ?? item.label);

              if (item.label === "Product") {
                return (
                  <div
                    key={item.label}
                    ref={productDropdownRef}
                    className="relative"
                    onMouseEnter={() => {
                      setHoveredItem(item.href);
                      setProductMenuOpen(true);
                    }}
                    onMouseLeave={() => setProductMenuOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setProductMenuOpen((prev) => !prev)}
                      onFocus={() => setHoveredItem(item.href)}
                      aria-expanded={productMenuOpen}
                      aria-haspopup="menu"
                      className={`relative inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[13px] tracking-[-0.005em] select-none transition-colors duration-300 outline-none focus-visible:ring-1 whitespace-nowrap cursor-pointer ${
                        isLightBar ? "focus-visible:ring-slate-400" : "focus-visible:ring-white/40"
                      }`}
                    >
                      {isSelected && (
                        <motion.div
                          layoutId="navbarFloatingPill"
                          className={`absolute inset-0 rounded-full pointer-events-none ${
                            isLightBar
                              ? "bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
                              : "bg-white/[0.09]"
                          }`}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : {
                                type: "spring",
                                stiffness: 360,
                                damping: 32,
                                mass: 0.7,
                              }
                          }
                        />
                      )}

                      <span
                        className={`relative z-10 inline-flex items-center gap-1 transition-colors duration-300 ease-out ${
                          isSelected
                            ? isLightBar
                              ? "text-[#0B0F17] font-medium"
                              : "text-white font-medium"
                            : isLightBar
                              ? "text-slate-600 hover:text-[#0B0F17] font-normal"
                              : "text-[#9ca3af] hover:text-white font-normal"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`w-3 h-3 opacity-65 transition-transform duration-200 ${
                            productMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    <AnimatePresence>
                      {productMenuOpen && (
                        <motion.div
                          role="menu"
                          aria-label="MAYA Products"
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                          transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute top-full left-0 pt-2.5 w-[224px] z-50"
                        >
                          <div
                            onMouseLeave={() => setHoveredProduct(null)}
                            className={`p-1 rounded-[16px] border flex flex-col gap-0.5 ${
                              isLightBar
                                ? "bg-white border-slate-200 shadow-[0_18px_42px_rgba(15,23,42,0.12)]"
                                : "bg-[#0b0d12] border-white/[0.12] shadow-[0_20px_48px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
                            }`}
                          >
                            {PRODUCT_ITEMS.map((product) => {
                              const isProductHovered = hoveredProduct === product.label;
                              return (
                                <Link
                                  key={product.label}
                                  href={product.href}
                                  role="menuitem"
                                  onMouseEnter={() => setHoveredProduct(product.label)}
                                  onFocus={() => setHoveredProduct(product.label)}
                                  onBlur={() => setHoveredProduct(null)}
                                  onClick={(e) => {
                                    setProductMenuOpen(false);
                                    setHoveredProduct(null);
                                    handleNavClick(e, product.href);
                                  }}
                                  className={`relative px-3 py-2 rounded-[11px] text-[13px] tracking-[-0.005em] outline-none focus-visible:ring-1 ${
                                    isLightBar ? "focus-visible:ring-slate-400" : "focus-visible:ring-white/40"
                                  }`}
                                >
                                  {isProductHovered && (
                                    <motion.span
                                      layoutId="navbarProductPill"
                                      aria-hidden="true"
                                      className={`absolute inset-0 rounded-[11px] pointer-events-none ${
                                        isLightBar
                                          ? "bg-slate-100"
                                          : "bg-[#161a24]"
                                      }`}
                                      transition={
                                        shouldReduceMotion
                                          ? { duration: 0 }
                                          : {
                                              type: "spring",
                                              stiffness: 280,
                                              damping: 28,
                                              mass: 0.7,
                                            }
                                      }
                                    />
                                  )}
                                  <span
                                    className={`relative z-10 block transition-[color,transform] duration-200 ease-out ${
                                      isProductHovered
                                        ? isLightBar
                                          ? "text-[#0B0F17] translate-x-0.5"
                                          : "text-white translate-x-0.5"
                                        : isLightBar
                                          ? "text-slate-600"
                                          : "text-[#9ca3af]"
                                    }`}
                                  >
                                    {product.label}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              const itemClassName = `relative px-3.5 py-1.5 rounded-full text-[13px] tracking-[-0.005em] select-none transition-colors duration-300 outline-none focus-visible:ring-1 whitespace-nowrap cursor-pointer ${
                isLightBar ? "focus-visible:ring-slate-400" : "focus-visible:ring-white/40"
              }`;

              const itemContent = (
                <>
                  {isSelected && (
                    <motion.div
                      layoutId="navbarFloatingPill"
                      className={`absolute inset-0 rounded-full pointer-events-none ${
                        isLightBar
                          ? "bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
                          : "bg-white/[0.09]"
                      }`}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                            type: "spring",
                            stiffness: 360,
                            damping: 32,
                            mass: 0.7,
                          }
                      }
                    />
                  )}

                  <span
                    className={`relative z-10 transition-colors duration-300 ease-out ${
                      isSelected
                        ? isLightBar
                          ? "text-[#0B0F17] font-medium"
                          : "text-white font-medium"
                        : isLightBar
                          ? "text-slate-600 hover:text-[#0B0F17] font-normal"
                          : "text-[#9ca3af] hover:text-white font-normal"
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              );

              if (item.isStatic) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    onMouseEnter={() => {
                      setHoveredItem(item.href);
                      setProductMenuOpen(false);
                    }}
                    onFocus={() => setHoveredItem(item.href)}
                    onBlur={() => setHoveredItem(null)}
                    className={itemClassName}
                  >
                    {itemContent}
                  </button>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  onMouseEnter={() => {
                    setHoveredItem(item.href);
                    setProductMenuOpen(false);
                  }}
                  onFocus={() => setHoveredItem(item.href)}
                  onBlur={() => setHoveredItem(null)}
                  className={itemClassName}
                >
                  {itemContent}
                </Link>
              );
            })}
            </div>
          </LayoutGroup>

          <span
            aria-hidden="true"
            className={`w-px h-3.5 mx-1.5 shrink-0 ${
              isLightBar ? "bg-slate-300/80" : "bg-white/[0.12]"
            }`}
          />

          <Link
            href="/contact"
            className={`group relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium tracking-[-0.01em] border active:scale-[0.97] transition-all duration-200 outline-none focus-visible:ring-1 whitespace-nowrap cursor-pointer ${
              isLightBar
                ? "text-[#0B0F17] bg-[#0B0F17]/[0.05] hover:bg-[#0B0F17]/[0.10] border-slate-200/90 hover:border-slate-300 focus-visible:ring-slate-400"
                : "text-white/95 hover:text-white bg-white/[0.09] hover:bg-white/[0.16] border-white/[0.14] hover:border-white/[0.26] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] focus-visible:ring-white/60"
            }`}
          >
            <span className="relative z-10">Contact</span>
            <ArrowUpRight
              aria-hidden="true"
              className={`relative z-10 w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px] ${
                isLightBar
                  ? "text-slate-500 group-hover:text-[#0B0F17]"
                  : "text-white/70 group-hover:text-white"
              }`}
            />
          </Link>
        </nav>

        {/* Header Actions: Theme Switcher, Sign In CTA & Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3.5 text-[13px] shrink-0">
          <ThemeToggle surface={isLightBar ? "light" : "dark"} />

          <Link
            href="/login"
            className={`group relative inline-flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2 rounded-full font-medium text-[11.5px] sm:text-[12.5px] active:scale-[0.98] transition-all duration-300 shadow-sm outline-none focus-visible:ring-2 whitespace-nowrap shrink-0 ${
              isLightBar
                ? "bg-[#0B0F17] text-white hover:bg-slate-800 focus-visible:ring-slate-500"
                : "bg-white text-black hover:bg-neutral-100 focus-visible:ring-white/80"
            }`}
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
            className={`xl:hidden w-8.5 h-8.5 rounded-full border flex items-center justify-center transition-colors outline-none focus-visible:ring-1 shrink-0 cursor-pointer ${
              isLightBar
                ? "border-slate-200 bg-slate-100/90 text-[#0B0F17] hover:border-slate-300 focus-visible:ring-slate-400"
                : "border-white/12 bg-[#0b0d11]/80 text-white/90 hover:text-white hover:border-white/25 focus-visible:ring-white/60"
            }`}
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
            className={`xl:hidden overflow-hidden pt-3 pb-2 border-t mt-2.5 flex flex-col gap-1 ${
              isLightBar ? "border-slate-200/80" : "border-white/[0.08]"
            }`}
          >
            {NAV_ITEMS.map((item) => {
              if (item.label === "Product") {
                return (
                  <div key="mobile-Product" className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setMobileProductOpen((prev) => !prev)}
                      aria-expanded={mobileProductOpen}
                      className={`px-3 py-2.5 rounded-xl text-[13px] font-normal flex items-center justify-between transition-colors outline-none focus-visible:ring-1 cursor-pointer ${
                        isLightBar
                          ? "text-slate-700 hover:text-[#0B0F17] hover:bg-slate-100 focus-visible:ring-slate-400"
                          : "text-[#cbd5e1] hover:text-white hover:bg-white/[0.05] focus-visible:ring-white/50"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 opacity-65 transition-transform duration-200 ${
                          mobileProductOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {mobileProductOpen && (
                      <div className="pl-3 pr-1 py-1 flex flex-col gap-0.5">
                        {PRODUCT_ITEMS.map((product) => (
                          <Link
                            key={`mobile-${product.label}`}
                            href={product.href}
                            onClick={(e) => handleNavClick(e, product.href)}
                            className={`px-3 py-2 rounded-lg text-[12.5px] transition-colors outline-none focus-visible:ring-1 ${
                              isLightBar
                                ? "text-slate-600 hover:text-[#0B0F17] hover:bg-slate-100 focus-visible:ring-slate-400"
                                : "text-[#9ca3af] hover:text-white hover:bg-white/[0.05] focus-visible:ring-white/50"
                            }`}
                          >
                            {product.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              const mobileItemClassName = `px-3 py-2.5 rounded-xl text-[13px] font-normal text-left transition-colors outline-none focus-visible:ring-1 cursor-pointer ${
                isLightBar
                  ? "text-slate-700 hover:text-[#0B0F17] hover:bg-slate-100 focus-visible:ring-slate-400"
                  : "text-[#cbd5e1] hover:text-white hover:bg-white/[0.05] focus-visible:ring-white/50"
              }`;

              if (item.isStatic) {
                return (
                  <button
                    key={`mobile-${item.label}`}
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileItemClassName}
                  >
                    {item.label}
                  </button>
                );
              }

              return (
                <Link
                  key={`mobile-${item.label}`}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={mobileItemClassName}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={`mt-1 px-3 py-2.5 rounded-xl text-[13px] font-medium border flex items-center justify-between transition-colors cursor-pointer outline-none focus-visible:ring-1 ${
                isLightBar
                  ? "text-[#0B0F17] bg-slate-100 border-slate-200 focus-visible:ring-slate-400"
                  : "text-white bg-white/[0.07] border-white/[0.12] focus-visible:ring-white/50"
              }`}
            >
              <span>Contact</span>
              <ArrowUpRight
                className={`w-3.5 h-3.5 ${isLightBar ? "text-slate-600" : "text-white/75"}`}
                aria-hidden="true"
              />
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
