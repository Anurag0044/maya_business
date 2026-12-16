"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface AccordionGalleryItem {
  image?: string;
  renderScene?: (isActive: boolean, isDark: boolean) => React.ReactNode;
  label: string;
  link?: string;
  docHref?: string;
  docLabel?: string;
  alt?: string;
  eyebrow?: string;
  description?: string;
  metric?: string;
}

export interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  defaultIndex?: number;
  expandRatio?: number;
  trigger?: "hover" | "click";
  orientation?: "horizontal" | "vertical";
  height?: number;
  gap?: number;
  radius?: number;
  grayscale?: boolean;
  showLabels?: boolean;
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  isDark?: boolean;
  activeIndex?: number;
  onActiveChange?: (index: number) => void;
  className?: string;
}

export default function AccordionGallery({
  items,
  defaultIndex = 2,
  expandRatio = 0.52,
  trigger = "hover",
  orientation = "horizontal",
  height = 460,
  gap = 10,
  radius = 16,
  grayscale = true,
  showLabels = true,
  duration = 0.78,
  ease = "expo.out",
  parallax = 0.45,
  tilt = 4,
  stagger = 0.045,
  accentColor = "rgba(255, 255, 255, 0.24)",
  overlayColor,
  textColor = "#ffffff",
  isDark = true,
  activeIndex: controlledIndex,
  onActiveChange,
  className = "",
}: AccordionGalleryProps) {
  const safeDefault = Math.min(Math.max(defaultIndex, 0), Math.max(items.length - 1, 0));
  const [internalIndex, setInternalIndex] = useState<number>(safeDefault);
  const activeIdx =
    typeof controlledIndex === "number"
      ? Math.min(Math.max(controlledIndex, 0), Math.max(items.length - 1, 0))
      : internalIndex;

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const mobileSlideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasAnimatedInitial = useRef(false);
  const isPointerHoveringRef = useRef(false);
  const lastScrollStepRef = useRef<number>(-1);
  const selectIndexRef = useRef<(idx: number) => void>(() => {});

  const selectIndex = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= items.length) return;
      if (typeof controlledIndex !== "number") {
        setInternalIndex(idx);
      }
      onActiveChange?.(idx);
    },
    [controlledIndex, items.length, onActiveChange]
  );

  useEffect(() => {
    selectIndexRef.current = selectIndex;
  }, [selectIndex]);

  // Clean up any active GSAP tweens only on unmount (never revert mid-hover!)
  useEffect(() => {
    const panels = panelRefs.current;
    const images = imageRefs.current;
    const contents = contentRefs.current;
    return () => {
      gsap.killTweensOf(panels.filter(Boolean));
      gsap.killTweensOf(images.filter(Boolean));
      gsap.killTweensOf(contents.filter(Boolean));
    };
  }, []);

  // Scroll-driven one-by-one card entrance, wave motion, and sequential focus on scroll
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const count = items.length;
    if (count === 0) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const desktopPanels = panelRefs.current.filter(Boolean) as HTMLDivElement[];
      if (desktopPanels.length === 0 || !containerRef.current) return;

      // 1. Desktop: smooth one-by-one staggered entrance when scrolling into view
      gsap.fromTo(
        desktopPanels,
        { y: 44, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.88,
          stagger: 0.12,
          ease: "expo.out",
          clearProps: "opacity",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 86%",
            once: true,
          },
        }
      );

      // 2. Desktop: continuous one-by-one vertical wave motion settling cleanly in view
      desktopPanels.forEach((panel, i) => {
        gsap.fromTo(
          panel,
          { yPercent: 3.5 + i * 1.4 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 86%",
              end: "bottom 85%",
              scrub: 0.75,
            },
          }
        );
      });

      // 3. Desktop: sequential card expansion across the visible scroll range (01 -> 05)
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 84%",
        end: "bottom 85%",
        onUpdate: (self) => {
          if (isPointerHoveringRef.current) return;
          const nextStep = Math.min(
            count - 1,
            Math.max(0, Math.floor(self.progress * count))
          );
          if (nextStep !== lastScrollStepRef.current) {
            lastScrollStepRef.current = nextStep;
            selectIndexRef.current(nextStep);
          }
        },
      });
    });

    mm.add("(max-width: 767px)", () => {
      const mobileSlides = mobileSlideRefs.current.filter(Boolean) as HTMLDivElement[];
      if (mobileSlides.length === 0 || !mobileTrackRef.current) return;

      gsap.fromTo(
        mobileSlides,
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.11,
          ease: "expo.out",
          clearProps: "opacity",
          scrollTrigger: {
            trigger: mobileTrackRef.current,
            start: "top 88%",
            once: true,
          },
        }
      );
    });

    return () => {
      mm.revert();
    };
  }, [items.length]);

  // Smooth continuous interpolation from current state on every hover/focus/click change
  useEffect(() => {
    const count = items.length;
    if (count === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const clampedExpand = Math.min(Math.max(expandRatio, 0.25), 0.85);
    const collapsedShare = count > 1 ? (1 - clampedExpand) / (count - 1) : 1;
    const animDuration = !hasAnimatedInitial.current || prefersReducedMotion ? 0 : duration;

    panelRefs.current.forEach((panel, i) => {
      if (!panel) return;
      const isActive = i === activeIdx;
      const flexTarget = isActive ? clampedExpand * 100 : collapsedShare * 100;
      const img = imageRefs.current[i];
      const content = contentRefs.current[i];

      const tiltAngle =
        prefersReducedMotion || orientation === "vertical"
          ? 0
          : isActive
            ? 0
            : i < activeIdx
              ? tilt
              : -tilt;

      gsap.to(panel, {
        flexBasis: `${flexTarget}%`,
        rotateY: tiltAngle,
        duration: animDuration,
        ease,
        overwrite: "auto",
      });

      if (img) {
        const offsetPercent =
          prefersReducedMotion || isActive
            ? 0
            : (i < activeIdx ? -1 : 1) * parallax * 9;

        gsap.to(img, {
          scale: isActive ? 1.02 : 1.1,
          xPercent: orientation === "horizontal" ? offsetPercent : 0,
          yPercent: orientation === "vertical" ? offsetPercent : 0,
          duration: animDuration,
          ease,
          overwrite: "auto",
        });
      }

      if (content) {
        const children = content.querySelectorAll("[data-stagger]");
        if (isActive) {
          gsap.to(content, {
            opacity: 1,
            y: 0,
            duration: animDuration * 0.72,
            ease,
            overwrite: "auto",
          });
          if (children.length > 0) {
            gsap.to(children, {
              opacity: 1,
              y: 0,
              duration: animDuration * 0.65,
              stagger: prefersReducedMotion ? 0 : stagger,
              ease,
              overwrite: "auto",
            });
          }
        } else {
          gsap.to(content, {
            opacity: 0,
            y: prefersReducedMotion ? 0 : 6,
            duration: animDuration * 0.22,
            ease,
            overwrite: "auto",
          });
          if (children.length > 0) {
            gsap.to(children, {
              opacity: 0,
              y: prefersReducedMotion ? 0 : 6,
              duration: animDuration * 0.18,
              ease,
              overwrite: "auto",
            });
          }
        }
      }
    });

    hasAnimatedInitial.current = true;
  }, [
    activeIdx,
    duration,
    ease,
    expandRatio,
    items.length,
    orientation,
    parallax,
    stagger,
    tilt,
  ]);

  // Center active slide when mobile track first mounts or resizes
  const activeIdxRef = useRef(activeIdx);
  activeIdxRef.current = activeIdx;
  const isProgrammaticScrollRef = useRef(false);
  const programmaticScrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const track = mobileTrackRef.current;
    if (!track) return;
    let lastWidth = track.clientWidth;

    const alignMobileTrack = (idx: number) => {
      const slide = mobileSlideRefs.current[idx];
      if (!track || !slide || track.clientWidth === 0) return;
      const targetLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
      track.scrollTo({ left: Math.max(0, targetLeft), behavior: "auto" });
    };

    if (lastWidth > 0) {
      alignMobileTrack(activeIdxRef.current);
    }

    const ro = new ResizeObserver(() => {
      const currentWidth = track.clientWidth;
      if (currentWidth > 0 && currentWidth !== lastWidth) {
        alignMobileTrack(activeIdxRef.current);
      }
      lastWidth = currentWidth;
    });
    ro.observe(track);

    return () => {
      ro.disconnect();
      if (programmaticScrollTimerRef.current !== null) {
        window.clearTimeout(programmaticScrollTimerRef.current);
      }
    };
  }, []);

  // Sync mobile swipe scroll position when changed manually
  const handleMobileScroll = useCallback(() => {
    if (isProgrammaticScrollRef.current) return;
    const track = mobileTrackRef.current;
    if (!track) return;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    mobileSlideRefs.current.forEach((slide, idx) => {
      if (!slide) return;
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    if (bestIdx !== activeIdx) {
      selectIndex(bestIdx);
    }
  }, [activeIdx, selectIndex]);

  const scrollToMobileSlide = useCallback(
    (idx: number) => {
      const track = mobileTrackRef.current;
      const slide = mobileSlideRefs.current[idx];
      selectIndex(idx);
      if (!track || !slide) return;
      const targetLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      isProgrammaticScrollRef.current = true;
      if (programmaticScrollTimerRef.current !== null) {
        window.clearTimeout(programmaticScrollTimerRef.current);
      }
      programmaticScrollTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, prefersReducedMotion ? 50 : 480);

      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [selectIndex]
  );

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const isHoriz = orientation === "horizontal";
    if ((isHoriz && e.key === "ArrowRight") || (!isHoriz && e.key === "ArrowDown")) {
      e.preventDefault();
      const next = (idx + 1) % items.length;
      selectIndex(next);
      triggerRefs.current[next]?.focus();
    } else if ((isHoriz && e.key === "ArrowLeft") || (!isHoriz && e.key === "ArrowUp")) {
      e.preventDefault();
      const prev = (idx - 1 + items.length) % items.length;
      selectIndex(prev);
      triggerRefs.current[prev]?.focus();
    } else if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
      e.preventDefault();
      selectIndex(idx);
    }
  };

  const resolvedOverlay =
    overlayColor ??
    (isDark
      ? "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(248,250,252,0.14) 52%, rgba(241,245,249,0.92) 100%)"
      : "linear-gradient(180deg, rgba(8,10,16,0.08) 0%, rgba(8,10,16,0.30) 48%, rgba(8,10,16,0.90) 100%)");

  return (
    <div
      ref={containerRef}
      className={`w-full select-none ${className}`}
      style={{ perspective: "1400px" }}
      role="region"
      aria-label="MAYA real business outcomes gallery"
    >
      {/* Desktop: Buttery GSAP Hover Accordion */}
      <div
        onPointerEnter={() => {
          isPointerHoveringRef.current = true;
        }}
        onPointerLeave={() => {
          isPointerHoveringRef.current = false;
        }}
        className={`hidden md:flex w-full ${orientation === "vertical" ? "flex-col" : "flex-row"}`}
        style={{
          height: `${height}px`,
          gap: `${gap}px`,
        }}
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIdx;

          return (
            <div
              key={`${item.label}-${idx}`}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              onMouseEnter={() => {
                isPointerHoveringRef.current = true;
                if (trigger === "hover") selectIndex(idx);
              }}
              onPointerEnter={() => {
                isPointerHoveringRef.current = true;
                if (trigger === "hover") selectIndex(idx);
              }}
              onPointerMove={() => {
                isPointerHoveringRef.current = true;
                if (trigger === "hover" && activeIdxRef.current !== idx) {
                  selectIndex(idx);
                }
              }}
              style={{
                borderRadius: `${radius}px`,
                borderColor: isDark
                  ? isActive
                    ? "rgba(255,255,255,0.95)"
                    : "rgba(226,232,240,0.75)"
                  : isActive
                    ? "rgba(148,163,184,0.85)"
                    : "rgba(203,213,225,0.8)",
                willChange: "flex-basis, transform",
              }}
              className={`group relative z-10 h-full min-w-0 overflow-hidden border text-left pointer-events-auto transition-[border-color,box-shadow,background-color] duration-500 ease-out ${
                isDark
                  ? `bg-gradient-to-b from-[#FFFFFF] to-[#F4F6FA] ${
                      isActive
                        ? "shadow-[0_28px_80px_-18px_rgba(255,255,255,0.14),0_20px_50px_-15px_rgba(0,0,0,0.85)]"
                        : "shadow-[0_14px_32px_-12px_rgba(0,0,0,0.65)]"
                    }`
                  : `bg-[#080A10] ${
                      isActive
                        ? "shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22),0_2px_8px_rgba(15,23,42,0.06)]"
                        : "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.16),0_2px_6px_rgba(15,23,42,0.04)]"
                    }`
              }`}
            >
              <button
                ref={(el) => {
                  triggerRefs.current[idx] = el;
                }}
                type="button"
                onMouseDown={(e) => {
                  // Keep mouse clicks from leaving a sticky keyboard focus ring on collapsed strips
                  e.preventDefault();
                }}
                onFocus={() => selectIndex(idx)}
                onClick={() => {
                  isPointerHoveringRef.current = true;
                  selectIndex(idx);
                  if (item.link && item.link !== "#") {
                    if (item.link.startsWith("#")) {
                      const target = document.querySelector(item.link);
                      target?.scrollIntoView({ behavior: "smooth" });
                    } else {
                      window.location.assign(item.link);
                    }
                  }
                }}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                aria-pressed={isActive}
                aria-label={`${item.label}${item.description ? `: ${item.description}` : ""}`}
                className={`absolute inset-0 z-[5] w-full h-full cursor-pointer rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset ${
                  isDark
                    ? "focus-visible:ring-[#0F172A]"
                    : "focus-visible:ring-white/90"
                }`}
              />
              {/* Custom live micro-animation scene OR full-bleed architectural image */}
              {item.renderScene ? (
                item.renderScene(isActive, isDark)
              ) : (
                item.image && (
                  <img
                    ref={(el) => {
                      imageRefs.current[idx] = el;
                    }}
                    src={item.image}
                    alt={item.alt ?? item.label}
                    width={900}
                    height={1200}
                    loading="lazy"
                    draggable={false}
                    className={`absolute inset-0 h-full w-full object-cover pointer-events-none will-change-transform transition-[filter] duration-700 ease-out ${
                      grayscale
                        ? isActive
                          ? "grayscale-0 contrast-[1.03] brightness-[0.94]"
                          : "grayscale contrast-[1.05] brightness-[0.52]"
                        : isActive
                          ? "brightness-[0.95]"
                          : "brightness-[0.58]"
                    }`}
                  />
                )
              )}

              {/* Obsidian vignette & metallic top hairline sheen */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ background: resolvedOverlay }}
              />
              <div
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-px pointer-events-none transition-opacity duration-500 ${
                  isActive ? "opacity-100" : "opacity-25"
                }`}
                style={{
                  background: isDark
                    ? "linear-gradient(90deg, transparent, rgba(15,23,42,0.14), transparent)"
                    : "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                }}
              />

              {/* Subtle top-right metric pill */}
              {item.metric && (
                <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-end pointer-events-none">
                  <span
                    className={`hidden sm:inline-flex items-center px-3 py-1 rounded-full text-[10px] font-medium tracking-[0.04em] backdrop-blur-xl border transition-opacity duration-400 ${
                      isDark
                        ? "bg-white/90 text-[#0F172A] border-slate-200/90 shadow-[0_6px_18px_rgba(15,23,42,0.08)]"
                        : "bg-[#0B0E14]/75 text-white/90 border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]"
                    } ${isActive ? "opacity-100" : "opacity-0"}`}
                  >
                    {item.metric}
                  </span>
                </div>
              )}

              {/* Collapsed vertical rail label (delayed fade-in prevents overlap with outgoing caption) */}
              {showLabels && (
                <span
                  className={`absolute inset-x-0 bottom-5 z-10 flex justify-center pointer-events-none px-2 transition-opacity ${
                    isActive
                      ? "opacity-0 duration-100 delay-0"
                      : "opacity-100 duration-300 delay-200"
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap ${
                      isDark ? "text-[#475569]" : "text-white/75"
                    }`}
                    style={{
                      writingMode: orientation === "horizontal" ? "vertical-rl" : "horizontal-tb",
                      transform: orientation === "horizontal" ? "rotate(180deg)" : "none",
                    }}
                  >
                    {item.label}
                  </span>
                </span>
              )}

              {/* Expanded editorial caption (valid inline-block spans inside <button>) */}
              {showLabels && (
                <span
                  ref={(el) => {
                    contentRefs.current[idx] = el as HTMLDivElement | null;
                  }}
                  style={{
                    color: isDark ? "#0F172A" : textColor,
                    opacity: isActive ? 1 : 0,
                  }}
                  className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 pointer-events-none"
                >
                  <span className="block min-w-0 max-w-[320px]">
                    {item.eyebrow && (
                      <span
                        data-stagger
                        className={`block text-[10px] font-medium uppercase tracking-[0.24em] mb-1.5 ${
                          isDark ? "text-[#64748B]" : "text-neutral-300/85"
                        }`}
                      >
                        {item.eyebrow}
                      </span>
                    )}
                    <span
                      data-stagger
                      className={`block text-[18px] sm:text-[21px] font-light tracking-[-0.02em] leading-tight ${
                        isDark ? "text-[#0B0F17]" : "text-white"
                      }`}
                    >
                      {item.label}
                    </span>
                    {item.description && (
                      <span
                        data-stagger
                        className={`block mt-2 text-[12.5px] sm:text-[13px] leading-[1.55] ${
                          isDark ? "text-[#475569]" : "text-neutral-300"
                        }`}
                      >
                        {item.description}
                      </span>
                    )}
                  </span>
                  {item.docHref && (
                    <span data-stagger className="relative z-20 block shrink-0 self-end lg:self-auto">
                      <Link
                        href={item.docHref}
                        tabIndex={isActive ? 0 : -1}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className={`group/doc inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium tracking-[0.01em] border backdrop-blur-md transition-all duration-200 whitespace-nowrap outline-none focus-visible:ring-2 ${
                          isActive ? "pointer-events-auto" : "pointer-events-none"
                        } ${
                          isDark
                            ? "bg-[#0F172A]/[0.06] hover:bg-[#0F172A] text-[#0F172A] hover:text-white border-slate-300/85 hover:border-[#0F172A] focus-visible:ring-[#0F172A]"
                            : "bg-white/[0.08] hover:bg-white text-white/90 hover:text-[#0B0F17] border-white/[0.16] hover:border-white focus-visible:ring-white/90"
                        }`}
                      >
                        <span>{item.docLabel ?? "Read docs"}</span>
                        <span
                          aria-hidden="true"
                          className="text-[11px] leading-none transition-transform duration-200 group-hover/doc:translate-x-0.5"
                        >
                          →
                        </span>
                      </Link>
                    </span>
                  )}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile: Native Swipeable Image Cards (Handles Calls, Books Appointments, etc.) */}
      <div className="md:hidden">
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          tabIndex={0}
          role="group"
          aria-label="Swipeable outcome image cards"
          style={{ overscrollBehaviorX: "contain" }}
          className="no-scrollbar flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2 outline-none rounded-2xl focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={`mobile-${item.label}-${idx}`}
                ref={(el) => {
                  mobileSlideRefs.current[idx] = el;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${items.length}: ${item.label}`}
                style={{ borderRadius: `${radius}px` }}
                className={`relative shrink-0 basis-[82%] aspect-[3/4] snap-center overflow-hidden border transition-all duration-300 ${
                  isDark
                    ? isActive
                      ? "border-white/90 bg-gradient-to-b from-[#FFFFFF] to-[#F4F6FA] shadow-[0_24px_60px_-15px_rgba(255,255,255,0.14),0_18px_40px_-12px_rgba(0,0,0,0.8)]"
                      : "border-slate-200/80 bg-gradient-to-b from-[#FFFFFF] to-[#F4F6FA]"
                    : isActive
                      ? "border-slate-300/90 bg-[#080A10] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.04)]"
                      : "border-slate-300/75 bg-[#080A10] shadow-[0_14px_32px_-14px_rgba(15,23,42,0.12)]"
                }`}
              >
                {item.renderScene ? (
                  item.renderScene(isActive, isDark)
                ) : (
                  item.image && (
                    <img
                      src={item.image}
                      alt={item.alt ?? item.label}
                      width={900}
                      height={1200}
                      loading="lazy"
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                    />
                  )
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: resolvedOverlay }}
                />

                {item.metric && (
                  <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-end pointer-events-none">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium tracking-[0.06em] border backdrop-blur-xl ${
                        isDark
                          ? "bg-white/90 text-[#0F172A] border-slate-200/90"
                          : "bg-[#0B0E14]/75 text-white/90 border-white/[0.09]"
                      }`}
                    >
                      {item.metric}
                    </span>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 z-10 p-5 pointer-events-none">
                  {item.eyebrow && (
                    <div
                      className={`text-[10px] font-medium uppercase tracking-[0.22em] mb-1 ${
                        isDark ? "text-[#64748B]" : "text-neutral-300/85"
                      }`}
                    >
                      {item.eyebrow}
                    </div>
                  )}
                  <h4
                    className={`text-[19px] font-light tracking-[-0.02em] leading-tight ${
                      isDark ? "text-[#0B0F17]" : "text-white"
                    }`}
                  >
                    {item.label}
                  </h4>
                  {item.description && (
                    <p
                      className={`mt-1.5 text-[12.5px] leading-[1.55] ${
                        isDark ? "text-[#475569]" : "text-neutral-300"
                      }`}
                    >
                      {item.description}
                    </p>
                  )}
                  {item.docHref && (
                    <div className="mt-3 flex justify-end">
                      <Link
                        href={item.docHref}
                        className={`group/doc inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium tracking-[0.01em] border backdrop-blur-md transition-all duration-200 pointer-events-auto whitespace-nowrap ${
                          isDark
                            ? "bg-[#0F172A]/[0.06] active:bg-[#0F172A] text-[#0F172A] active:text-white border-slate-300/85"
                            : "bg-white/[0.08] active:bg-white text-white/90 active:text-[#0B0F17] border-white/[0.16]"
                        }`}
                      >
                        <span>{item.docLabel ?? "Read docs"}</span>
                        <span aria-hidden="true" className="text-[11px] leading-none">
                          →
                        </span>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Accessible marker pills on mobile */}
        <div
          role="group"
          aria-label="Choose an outcome card"
          className="mt-3 flex items-center justify-center gap-1"
        >
          {items.map((item, idx) => {
            const isCurrent = idx === activeIdx;
            return (
              <button
                key={`dot-${item.label}-${idx}`}
                type="button"
                onClick={() => scrollToMobileSlide(idx)}
                aria-label={`Show ${item.label}`}
                aria-current={isCurrent ? "true" : undefined}
                style={{ touchAction: "manipulation" }}
                className={`p-2 flex items-center justify-center cursor-pointer outline-none rounded-full focus-visible:ring-2 ${
                  isDark ? "focus-visible:ring-white/75" : "focus-visible:ring-[#0F172A]"
                }`}
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? isDark
                        ? "w-6 bg-white"
                        : "w-6 bg-[#0F172A]"
                      : isDark
                        ? "w-1.5 bg-white/25"
                        : "w-1.5 bg-slate-300"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
