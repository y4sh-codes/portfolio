"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pointerFlow } from "./pointer-flow";
import { world } from "./world";
gsap.registerPlugin(ScrollTrigger);

export default function Thread({
  onStep,
  onReady,
  active,
}: {
  onStep: (n: number) => void;
  onReady: (v: boolean) => void;
  active: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const started = useRef(false);
  const playbackChanged = useRef(false);
  useEffect(() => {
    started.current = active;
    playbackChanged.current = true;
  }, [active]);
  useEffect(() => {
    const el = canvas.current!;
    const scenes = Array.from(
      document.querySelectorAll<HTMLElement>(".story section"),
    );

    scenes.forEach((scene) => {
      scene.inert = true;
    });
    const films = scenes.map((s) =>
      s.querySelector<HTMLVideoElement>(".film video"),
    );
    const clips = films.filter(
      (film): film is HTMLVideoElement => film !== null,
    );
    const compact = matchMedia(
      "(pointer:coarse) and (any-hover:none) and (max-width:1024px)",
    );
    let playing: HTMLVideoElement | null = null;
    function playOnly(clip: HTMLVideoElement | null) {
      if (playing === clip) return;
      playing?.pause();
      playing = clip;
      if (clip) {
        clip.muted = true;
        // Phones may deny autoplay in power saving mode. The same film
        // remains playable through the native controls in the project dialog.
        void clip.play().catch(() => {});
      }
    }
    const photo = document.querySelector<HTMLElement>(".profilePhoto")!;
    const stopPointerFlow = pointerFlow();
    const rail = document.querySelector<HTMLElement>(".rail i")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let engine: ReturnType<typeof world> | undefined;
    try {
      if (el.getContext("webgl2")) engine = world(el, compact.matches);
    } catch (error) {
      console.warn("Using static scenes", error);
    }
    if (!engine) el.classList.add("fallback");
    let frame = 0,
      time = 0,
      last = 0,
      mx = 0,
      my = 0,
      x = 0,
      y = 0,
      dirty = true,
      progress = 0,
      previous = -1;
    // The chapter anchors are spaced in viewport heights. Preserve the
    // fractional chapter on rotation, including while a dialog locks scroll.
    const end = document.getElementById("contact")!;
    let layoutWidth = window.innerWidth;
    let destination = 0;
    const trigger = ScrollTrigger.create({
      start: 0,
      end: () => end.offsetTop,
      onUpdate: (self) => {
        if (layoutWidth !== window.innerWidth) return;
        destination = self.progress * 10;
        dirty = true;
      },
    });
    destination = progress = trigger.progress * 10;
    function pointer(e: PointerEvent) {
      // A swipe should move the camera only along its scroll path.
      if (compact.matches) return;
      mx = e.clientX / innerWidth - 0.5;
      my = 0.5 - e.clientY / innerHeight;
    }
    function resize() {
      if (layoutWidth !== window.innerWidth) {
        const position = destination / 10;
        layoutWidth = window.innerWidth;
        trigger.refresh();
        window.scrollTo({ top: position * end.offsetTop, behavior: "instant" });
        trigger.update();
      }
      engine?.resize();
      dirty = true;
    }
    function loaded() {
      dirty = true;
    }
    clips.forEach((clip) => {
      clip.addEventListener("loadedmetadata", loaded);
      clip.addEventListener("seeked", loaded);
    });
    window.addEventListener("load", loaded);
    let renderedAt = -Infinity;
    let velocity = 0;
    let lastStep = -1;
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (playbackChanged.current) {
        dirty = true;
        playbackChanged.current = false;
      }
      if (!dirty && (!started.current || reduce.matches)) return;
      const dt = Math.min(0.07, (now - last) / 1000);
      last = now;
      const reduced = reduce.matches;
      const mobile = compact.matches;
      const glide = !reduced && Math.abs(destination - progress) > 0.0005;
      if (mobile && glide) {
        // Critically damped tracking keeps the velocity continuous between
        // touch events, momentum scrolling and the browser settling on a chapter.
        const elapsed = Math.min(dt, 1 / 30);
        const rate = 20;
        const decay = Math.exp(-rate * elapsed);
        const delta = progress - destination;
        const change = (velocity + rate * delta) * elapsed;
        progress = gsap.utils.clamp(
          0,
          10,
          destination + (delta + change) * decay,
        );
        velocity = (velocity - rate * change) * decay;
      } else {
        velocity = 0;
        progress = glide
          ? progress + (destination - progress) * (1 - Math.exp(-dt * 11))
          : destination;
      }
      const p = reduced ? Math.round(progress) : progress;
      if (!reduced && started.current) time += dt;
      x += (mx - x) * 0.075;
      y += (my - y) * 0.075;
      const step = Math.round(p);
      if (dirty) {
        if (step !== lastStep) {
          onStep(step);
          if (lastStep >= 0) scenes[lastStep].inert = true;
          scenes[step].inert = false;
          lastStep = step;
        }
        rail.style.height = p * 10 + "%";
        photo.style.setProperty(
          "--tilt",
          Math.max(-1, Math.min(1, 1 - p)) * 66 + "deg",
        );
        scenes.forEach((s, i) => {
          const d = i - p,
            a = Math.abs(d);
          if (a > 0.64 && s.style.visibility === "hidden") return;
          s.style.visibility = a > 0.64 ? "hidden" : "visible";
          if (a > 0.64) return;
          const fade = mobile
            ? gsap.utils.clamp(0, 1, (a - 0.3) / 0.25)
            : gsap.utils.clamp(0, 1, (a - 0.18) / 0.38);
          s.style.opacity = String(1 - fade);
          s.style.filter =
            mobile || fade === 0 ? "none" : "blur(" + fade * 9 + "px)";
          s.style.transform = mobile
            ? "none"
            : "translateY(" + d * fade * 72 + "px)";
          const clip = films[i];
          if (clip && !mobile) {
            clip.parentElement!.style.setProperty("--offset", String(d));
            if (!reduced) {
              if (clip.preload === "none") {
                clip.preload = "auto";
                clip.load();
              }
              // Coalesce desktop scroll updates while the decoder seeks.
              if (Number.isFinite(clip.duration) && !clip.seeking) {
                const at = Math.min(
                  clip.duration - 1 / 24,
                  Math.max(0, (0.5 - d) * clip.duration),
                );
                if (Math.abs(at - clip.currentTime) > 0.035)
                  clip.currentTime = at;
              }
            }
          }
        });
        playOnly(
          mobile && started.current && !reduced && !document.hidden
            ? films[step]
            : null,
        );
        dirty = glide;
      }
      // Draw every moving frame, including the last one. Only idle scenery
      // yields rendering time to inline video playback.
      const moving = glide || p !== previous;
      if (
        mobile &&
        !reduced &&
        !moving &&
        now - renderedAt < (playing ? 65 : 32)
      )
        return;
      renderedAt = now;
      engine?.render(
        p,
        reduced ? 0 : time,
        reduced ? 0 : x,
        reduced ? 0 : y,
        reduced || previous < 0
          ? 0
          : mobile
            ? Math.abs(velocity) / 60
            : Math.abs(previous - p),
      );
      if (previous < 0) onReady(true);
      previous = p;
    }
    document.addEventListener("visibilitychange", loaded);
    compact.addEventListener("change", resize);
    draw(0);
    window.addEventListener("pointermove", pointer);
    window.addEventListener("resize", resize);
    reduce.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      stopPointerFlow();
      playOnly(null);
      document.removeEventListener("visibilitychange", loaded);
      compact.removeEventListener("change", resize);
      clips.forEach((clip) => {
        clip.removeEventListener("loadedmetadata", loaded);
        clip.removeEventListener("seeked", loaded);
      });
      window.removeEventListener("load", loaded);
      trigger.kill();
      engine?.dispose();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("resize", resize);
      reduce.removeEventListener("change", resize);
    };
  }, [onReady, onStep]);
  return <canvas ref={canvas} aria-hidden />;
}
