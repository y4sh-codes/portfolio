"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import AmbientField from "@/components/redesign/AmbientField";
import CustomCursor from "@/components/redesign/CustomCursor";
import Preloader from "@/components/redesign/Preloader";
import Navbar from "@/components/redesign/Navbar";
import ChapterRail from "@/components/redesign/ChapterRail";
import HeroSection from "@/components/redesign/HeroSection";
import KineticBand from "@/components/redesign/KineticBand";
import WorkSection from "@/components/redesign/WorkSection";
import ContributionsSection from "@/components/redesign/ContributionsSection";
import StackSection from "@/components/redesign/StackSection";
import AboutSection from "@/components/redesign/AboutSection";
import ContactFooter from "@/components/redesign/ContactFooter";
import ProjectModal from "@/components/redesign/ProjectModal";
import CommandPalette from "@/components/redesign/CommandPalette";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SECTION_IDS = ["home", "work", "activity", "stack", "about", "contact"];

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [entered, setEntered] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Sync theme state with the pre-hydration class set in layout.tsx
  useEffect(() => {
    const isLight = document.documentElement.classList.contains("light");
    setTheme(isLight ? "light" : "dark");
  }, []);

  // Buttery smooth Lenis inertia scroll synced directly with GSAP ticker + ScrollTrigger
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis cleanly while modal or command palette is open (and during preloader)
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (!entered || selectedProject !== null || paletteOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [entered, selectedProject, paletteOpen]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(next);
      document
        .querySelectorAll('meta[name="theme-color"]')
        .forEach((meta) => {
          meta.removeAttribute("media");
          meta.setAttribute("content", next === "light" ? "#f5f4f0" : "#060708");
        });
      try {
        localStorage.setItem("portfolio-theme", next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setEntered(true);
  }, []);

  const jumpTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
      return;
    }
    if (lenisRef.current) {
      // Ensure Lenis is running if triggered from a stopped state (e.g. CommandPalette)
      if (entered) lenisRef.current.start();
      lenisRef.current.scrollTo(el, { duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [entered]);

  // Global ⌘K / Ctrl+K shortcut for Linux/power-user command palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Zero-re-render pointer spotlight tracking across all .spotlight-card nodes
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = e.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>(".spotlight-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    return () => root.removeEventListener("pointermove", onMove);
  }, []);

  // Hero entrance triggered smoothly as preloader shutters part
  useGSAP(
    () => {
      if (!entered) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.fromTo(
          ".hero-line",
          { yPercent: 112, rotationX: -26, opacity: 0 },
          {
            yPercent: 0,
            rotationX: 0,
            opacity: 1,
            duration: 1.15,
            stagger: 0.11,
            clearProps: "transform",
          },
        ).fromTo(
          ".hero-reveal",
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.96,
            stagger: 0.09,
            clearProps: "transform",
          },
          "-=0.74",
        );

        ScrollTrigger.refresh();
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [entered] },
  );

  // Scroll-driven GSAP choreography (scrub: true works seamlessly with Lenis damping)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Active navigation section tracking
      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Top scroll progress hairline (only when motion is enabled)
        if (progressRef.current) {
          gsap.to(progressRef.current, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          });
        }

        // Pre-hide hero lines until preloader shutters open
        gsap.set(".hero-line", { yPercent: 112, opacity: 0 });
        gsap.set(".hero-reveal", { y: 26, opacity: 0 });

        // Hero scroll-away depth fade & glow parallax (no double-damping with Lenis)
        gsap.to(".hero-portrait", {
          y: 48,
          scale: 0.96,
          opacity: 0.72,
          ease: "none",
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        gsap.to(".hero-glow", {
          y: 120,
          scale: 1.18,
          opacity: 0.4,
          ease: "none",
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        // Dual-row kinetic band: calm, pixel-bounded drift (slow & smooth on mobile)
        const isSmallViewport = () => window.innerWidth < 768;
        gsap.to(".kinetic-row-left", {
          x: () => (isSmallViewport() ? -75 : -190),
          ease: "none",
          scrollTrigger: {
            trigger: ".kinetic-band",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });

        gsap.to(".kinetic-row-right", {
          x: () => (isSmallViewport() ? 65 : 165),
          ease: "none",
          scrollTrigger: {
            trigger: ".kinetic-band",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });

        // Split-word masked heading cascade on every section
        gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((section) => {
          const words = section.querySelectorAll<HTMLElement>(".split-word");
          if (words.length > 0) {
            gsap.fromTo(
              words,
              { yPercent: 112, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.98,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: section,
                  start: "top 86%",
                  once: true,
                },
              },
            );
          }
        });

        // Faint horizontal kinetic section watermarks scrubbed smoothly
        gsap.utils
          .toArray<HTMLElement>(".section-watermark")
          .forEach((watermark) => {
            const drift = Number(watermark.dataset.drift ?? -8);
            gsap.to(watermark, {
              xPercent: drift,
              ease: "none",
              scrollTrigger: {
                trigger: watermark.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            });
          });

        // Self-drawing hairline section dividers
        gsap.utils.toArray<HTMLElement>(".draw-line").forEach((line) => {
          gsap.fromTo(
            line,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.15,
              ease: "power2.out",
              scrollTrigger: {
                trigger: line,
                start: "top 88%",
                once: true,
              },
            },
          );
        });

        // Section headers & content reveals
        gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((el) => {
          gsap.from(el, {
            y: 30,
            opacity: 0,
            duration: 0.98,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          });
        });

        // Project cards: smooth 3D tilt-in rise + scrubbed inner zoom (zero heavy clip-path thrash)
        gsap.set(".project-card", { opacity: 0, y: 40, rotationX: 6 });
        ScrollTrigger.batch(".project-card", {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              rotationX: 0,
              opacity: 1,
              duration: 1.0,
              stagger: 0.12,
              ease: "power3.out",
              clearProps: "transform",
              overwrite: true,
            });
          },
        });

        gsap.utils.toArray<HTMLElement>(".project-media-inner").forEach((inner) => {
          gsap.fromTo(
            inner,
            { scale: 1.09 },
            {
              scale: 1.0,
              ease: "none",
              scrollTrigger: {
                trigger: inner.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });

        // GitHub contribution stat count-ups (reads live data-count at enter time)
        gsap.utils.toArray<HTMLElement>(".stat-counter").forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 86%",
            once: true,
            onEnter: () => {
              const target = Number(el.dataset.count ?? 0);
              const suffix = el.dataset.suffix ?? "";
              const obj = { val: 0 };
              gsap.to(obj, {
                val: target,
                duration: 1.55,
                ease: "power2.out",
                onUpdate: () => {
                  const latestTarget = Number(el.dataset.count ?? target);
                  const ratio = target > 0 ? obj.val / target : 1;
                  const n = Math.round(latestTarget * ratio);
                  el.textContent =
                    suffix === ""
                      ? n.toLocaleString("en-US")
                      : `${n}${suffix}`;
                },
              });
            },
          });
        });

        // Contribution heatmap 52-column GPU wave ripple
        const heatmap = document.querySelector<HTMLElement>(".heatmap-grid");
        if (heatmap) {
          gsap.from(".heatmap-col", {
            scaleY: 0.25,
            y: 12,
            opacity: 0,
            transformOrigin: "bottom center",
            duration: 0.72,
            stagger: { amount: 0.95, from: "start" },
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: heatmap,
              start: "top 86%",
              once: true,
            },
          });
        }

        // Stack bento staggered reveal + cascading tool pills
        gsap.set(".stack-card", { opacity: 0, y: 26 });
        ScrollTrigger.batch(".stack-card", {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform",
              overwrite: true,
            });
            batch.forEach((card) => {
              const pills = card.querySelectorAll<HTMLElement>(".stack-pill");
              if (pills.length) {
                gsap.fromTo(
                  pills,
                  { opacity: 0, y: 10, scale: 0.95 },
                  {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.56,
                    stagger: 0.028,
                    delay: 0.14,
                    ease: "power2.out",
                    clearProps: "transform",
                  },
                );
              }
            });
          },
        });

        // Rotating geometric reticle in Contact footer scrubbed smoothly with Lenis
        gsap.to(".contact-reticle", {
          rotation: 165,
          ease: "none",
          scrollTrigger: {
            trigger: "#contact",
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        });

        // Soft ambient scroll-scrubbed emerald horizon aura (pure radial-gradient, zero blur filter)
        gsap.to(".scroll-orb", {
          yPercent: 22,
          xPercent: -12,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });

        // Staggered education card slide in About section
        const eduCards = gsap.utils.toArray<HTMLElement>(".edu-card");
        if (eduCards.length) {
          gsap.from(eduCards, {
            x: -22,
            opacity: 0,
            duration: 0.85,
            stagger: 0.11,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: eduCards[0],
              start: "top 88%",
              once: true,
            },
          });
        }
      });

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-void text-paper transition-colors duration-500"
    >
      <Preloader onComplete={handlePreloaderComplete} />
      <div inert={!entered}>
        <AmbientField theme={theme} />
        {/* Zero-blur pure radial ambient glow (butter-smooth 120fps on every GPU) */}
        <div
          aria-hidden="true"
          className="scroll-orb scroll-orb-bg pointer-events-none fixed -right-52 top-[10%] z-0 h-[720px] w-[720px] rounded-full will-change-transform"
        />
        <div aria-hidden="true" className="grain-overlay" />
        <CustomCursor />

        <Navbar
          activeSection={activeSection}
          theme={theme}
          onToggleTheme={toggleTheme}
          onJump={jumpTo}
          onOpenPalette={() => setPaletteOpen(true)}
          progressRef={progressRef}
        />

        <ChapterRail activeSection={activeSection} onJump={jumpTo} />

        <main id="main" className="relative z-10">
          <HeroSection entered={entered} onJump={jumpTo} />
          <KineticBand />
          <WorkSection onSelectProject={(i) => setSelectedProject(i)} />
          <ContributionsSection />
          <StackSection />
          <AboutSection />
        </main>

        <div className="relative z-10">
          <ContactFooter onJump={jumpTo} />
        </div>

        <ProjectModal
          selectedIndex={selectedProject}
          onClose={() => setSelectedProject(null)}
          onChangeIndex={(i) => setSelectedProject(i)}
        />

        <CommandPalette
          open={paletteOpen}
          theme={theme}
          onToggleTheme={toggleTheme}
          onClose={() => setPaletteOpen(false)}
          onOpenProject={(i) => setSelectedProject(i)}
          onJump={jumpTo}
        />
      </div>
    </div>
  );
}
