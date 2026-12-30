"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/**
 * Dual-layer custom cursor:
 * - Live-subscribes to prefers-reduced-motion changes
 * - Automatically restores native OS pointer while any native <dialog open> is up
 *   so modals (top layer) never lose cursor visibility
 * - Refreshes colors immediately on dark/light theme changes even while stationary
 */
export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const hoverMq = window.matchMedia("(any-hover: hover) and (pointer: fine)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let active = false;
    let visible = false;
    let isLabeled = false;
    let isInteractive = false;
    let modalOpen = false;
    let ringX: gsap.QuickToFunc | null = null;
    let ringY: gsap.QuickToFunc | null = null;
    let dotX: gsap.QuickToFunc | null = null;
    let dotY: gsap.QuickToFunc | null = null;

    const applyRingStyle = () => {
      const isDark = document.documentElement.classList.contains("dark");
      if (isLabeled) {
        gsap.to(ring, {
          scale: 1,
          borderColor: isDark
            ? "rgba(60, 230, 166, 0.65)"
            : "rgba(11, 143, 99, 0.6)",
          backgroundColor: isDark
            ? "rgba(6, 7, 8, 0.9)"
            : "rgba(255, 255, 255, 0.94)",
          duration: 0.24,
          ease: "power3.out",
        });
      } else if (isInteractive) {
        gsap.to(ring, {
          scale: 1.48,
          borderColor: isDark
            ? "rgba(60, 230, 166, 0.58)"
            : "rgba(11, 143, 99, 0.55)",
          backgroundColor: isDark
            ? "rgba(60, 230, 166, 0.08)"
            : "rgba(11, 143, 99, 0.09)",
          duration: 0.24,
          ease: "power3.out",
        });
      } else {
        gsap.to(ring, {
          scale: 1,
          borderColor: isDark
            ? "rgba(255, 255, 255, 0.28)"
            : "rgba(18, 20, 23, 0.28)",
          backgroundColor: "rgba(0, 0, 0, 0)",
          duration: 0.24,
          ease: "power3.out",
        });
      }
    };

    const syncCursorVisibility = () => {
      const hasOpenDialog = Boolean(document.querySelector("dialog[open]"));
      modalOpen = hasOpenDialog;
      if (!active || modalOpen) {
        document.documentElement.classList.remove("custom-cursor-active");
        gsap.set([ring, dot], { opacity: 0 });
        visible = false;
      } else {
        document.documentElement.classList.add("custom-cursor-active");
      }
    };

    const show = () => {
      if (!active || modalOpen || visible) return;
      visible = true;
      gsap.to(ring, { opacity: 1, duration: 0.22, ease: "power2.out" });
      gsap.to(dot, {
        opacity: isLabeled ? 0 : 1,
        duration: 0.18,
        ease: "power2.out",
      });
    };

    const onMove = (e: MouseEvent) => {
      if (!active || modalOpen || !ringX || !ringY || !dotX || !dotY) return;
      show();
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);
    };

    const onOver = (e: MouseEvent) => {
      if (!active || modalOpen) return;
      const target = e.target as HTMLElement | null;
      const isTextField = Boolean(target?.closest("input, textarea"));

      if (isTextField) {
        isLabeled = false;
        isInteractive = false;
        setLabel(null);
        gsap.to([ring, dot], { opacity: 0, duration: 0.16 });
        return;
      }

      if (visible) {
        gsap.to(ring, { opacity: 1, duration: 0.16 });
      }

      const labeled = target?.closest<HTMLElement>("[data-cursor-label]");
      if (labeled) {
        isLabeled = true;
        isInteractive = false;
        setLabel(labeled.dataset.cursorLabel ?? null);
        gsap.to(dot, { opacity: 0, scale: 0.4, duration: 0.16 });
        applyRingStyle();
        return;
      }

      isLabeled = false;
      setLabel(null);
      const interactive = target?.closest(
        'a, button, [role="button"], summary, [data-cursor="expand"]',
      );
      isInteractive = Boolean(interactive);
      gsap.to(dot, {
        opacity: visible ? 1 : 0,
        scale: isInteractive ? 1.5 : 1,
        duration: 0.22,
        ease: "power3.out",
      });
      applyRingStyle();
    };

    const onDown = () => {
      if (!active || modalOpen) return;
      gsap.to(ring, { scale: isLabeled ? 0.9 : 0.72, duration: 0.12 });
      gsap.to(dot, { scale: 0.7, duration: 0.12 });
    };

    const onUp = () => {
      if (!active || modalOpen) return;
      gsap.to(ring, {
        scale: isLabeled ? 1 : isInteractive ? 1.48 : 1,
        duration: 0.28,
        ease: "elastic.out(1, 0.5)",
      });
      gsap.to(dot, {
        scale: isInteractive ? 1.5 : 1,
        duration: 0.22,
        ease: "power3.out",
      });
    };

    const onLeave = () => {
      visible = false;
      isLabeled = false;
      isInteractive = false;
      setLabel(null);
      gsap.to([ring, dot], { opacity: 0, duration: 0.2 });
    };

    const enable = () => {
      if (active) return;
      active = true;
      gsap.set([ring, dot], { xPercent: -50, yPercent: -50 });
      ringX = gsap.quickTo(ring, "x", { duration: 0.3, ease: "power3.out" });
      ringY = gsap.quickTo(ring, "y", { duration: 0.3, ease: "power3.out" });
      dotX = gsap.quickTo(dot, "x", { duration: 0.055, ease: "power2.out" });
      dotY = gsap.quickTo(dot, "y", { duration: 0.055, ease: "power2.out" });
      syncCursorVisibility();
      window.addEventListener("mousemove", onMove, { passive: true });
      window.addEventListener("mouseover", onOver, { passive: true });
      window.addEventListener("mousedown", onDown, { passive: true });
      window.addEventListener("mouseup", onUp, { passive: true });
      document.addEventListener("mouseleave", onLeave);
    };

    const disable = () => {
      if (!active) return;
      active = false;
      visible = false;
      isLabeled = false;
      isInteractive = false;
      setLabel(null);
      document.documentElement.classList.remove("custom-cursor-active");
      gsap.set([ring, dot], { opacity: 0 });
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };

    const evaluate = () => {
      if (hoverMq.matches && motionMq.matches) {
        enable();
      } else {
        disable();
      }
    };

    // Watch theme changes (updates cursor color even while stationary over theme toggle)
    const themeObserver = new MutationObserver(() => {
      if (active) applyRingStyle();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Watch native <dialog open> attribute so modals show the real OS cursor in top layer
    const dialogObserver = new MutationObserver(() => {
      syncCursorVisibility();
    });
    dialogObserver.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });

    hoverMq.addEventListener("change", evaluate);
    motionMq.addEventListener("change", evaluate);
    evaluate();

    return () => {
      disable();
      themeObserver.disconnect();
      dialogObserver.disconnect();
      hoverMq.removeEventListener("change", evaluate);
      motionMq.removeEventListener("change", evaluate);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[80] flex items-center justify-center rounded-full border border-paper/30 opacity-0 transition-[width,height,padding] duration-[250ms] ease-outExpo will-change-transform ${
          label
            ? "h-8 w-auto min-w-[74px] whitespace-nowrap px-3.5 font-mono text-[10px] font-medium tracking-[0.14em] text-accent shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
            : "h-9 w-9"
        }`}
      >
        {label ?? null}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[81] h-[6px] w-[6px] rounded-full bg-accent opacity-0 shadow-[0_0_10px_rgba(60,230,166,0.55)] will-change-transform"
      />
    </>
  );
}
