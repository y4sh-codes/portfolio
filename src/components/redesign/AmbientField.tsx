"use client";

import { useEffect, useRef } from "react";

type NodePoint = {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  phase: number;
  radius: number;
};

/**
 * Ambient neural-filament canvas inspired by p5aholic.me & hsmkrt1996.com.
 * - Live-subscribes to prefers-reduced-motion changes
 * - Theme-aware static fallback redraws immediately on theme toggle
 * - Pauses off-tab and caps DPR for silky 60-120fps scrolling
 */
type Props = {
  theme: "dark" | "light";
};

export default function AmbientField({ theme }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<"dark" | "light">(theme);
  const drawStaticRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    // Redraw static reduced-motion canvas immediately when theme changes
    drawStaticRef.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let nodes: NodePoint[] = [];
    let scrollEnergy = 0;
    let lastScrollY = window.scrollY;
    let animating = false;

    const pointer = {
      tx: -9999,
      ty: -9999,
      x: -9999,
      y: -9999,
      active: false,
    };

    const seedNodes = () => {
      const spacing = width < 768 ? 118 : 98;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const jitterX = Math.sin(r * 12.9898 + c * 78.233) * 0.5 * 14;
          const jitterY = Math.cos(r * 39.3468 + c * 11.135) * 0.5 * 14;
          const bx = c * spacing + jitterX;
          const by = r * spacing + jitterY;
          nodes.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            phase: (r * 0.55 + c * 0.35) % (Math.PI * 2),
            radius: (r + c) % 7 === 0 ? 1.55 : 1.0,
          });
        }
      }
    };

    const resize = () => {
      const isLowEnd =
        window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 4) <= 4;
      dpr = Math.min(window.devicePixelRatio || 1, isLowEnd ? 1.25 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === "dark";
      ctx.fillStyle = isDark
        ? "rgba(255, 255, 255, 0.14)"
        : "rgba(18, 20, 23, 0.16)";
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const r = n.radius * 0.78;
        ctx.moveTo(n.baseX + r, n.baseY);
        ctx.arc(n.baseX, n.baseY, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    drawStaticRef.current = () => {
      if (motionMq.matches) drawStatic();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = Math.abs(y - lastScrollY);
      lastScrollY = y;
      scrollEnergy = Math.min(1, scrollEnergy + delta * 0.008);
    };

    const render = (time: number) => {
      if (!animating) return;
      const t = time * 0.0006;
      pointer.x += (pointer.tx - pointer.x) * 0.085;
      pointer.y += (pointer.ty - pointer.y) * 0.085;
      scrollEnergy *= 0.93;

      ctx.clearRect(0, 0, width, height);

      const influence = 210;
      const influenceSq = influence * influence;
      const activeNodes: { x: number; y: number; energy: number }[] = [];
      const hasScrollWave = scrollEnergy > 0.015;
      const scrollWaveOffset = hasScrollWave ? window.scrollY * 0.0055 : 0;
      const isDark = themeRef.current === "dark";

      // Batch all calm base dots into ONE single GPU fill call (sub-millisecond at 240Hz)
      ctx.fillStyle = isDark
        ? `rgba(255, 255, 255, ${Math.min(0.26, 0.11 + scrollEnergy * 0.06).toFixed(3)})`
        : `rgba(18, 20, 23, ${Math.min(0.24, 0.14 + scrollEnergy * 0.05).toFixed(3)})`;
      ctx.beginPath();

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const driftX = Math.sin(t + n.phase) * (4 + scrollEnergy * 4);
        const waveY = hasScrollWave
          ? Math.sin(n.baseX * 0.009 + scrollWaveOffset + t) * scrollEnergy * 12
          : 0;
        const driftY = Math.cos(t * 0.8 + n.phase) * 4 + waveY;

        let targetX = n.baseX + driftX;
        let targetY = n.baseY + driftY;
        let energy = 0;

        if (pointer.active) {
          const dx = targetX - pointer.x;
          const dy = targetY - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < influenceSq && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / influence) ** 2;
            targetX += (dx / dist) * force * 24;
            targetY += (dy / dist) * force * 24;
            energy = force;
          }
        }

        n.x += (targetX - n.x) * 0.11;
        n.y += (targetY - n.y) * 0.11;

        if (energy > 0.04) {
          activeNodes.push({ x: n.x, y: n.y, energy });
        } else {
          const r = n.radius * 0.78;
          ctx.moveTo(n.x + r, n.y);
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      // Render pointer-energized emerald dots (small handful only)
      for (let i = 0; i < activeNodes.length; i++) {
        const a = activeNodes[i];
        const alpha = Math.min(0.88, 0.14 + a.energy * 0.68);
        ctx.fillStyle = isDark
          ? `rgba(60, 230, 166, ${alpha.toFixed(3)})`
          : `rgba(11, 143, 99, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.15 + a.energy * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }

      if (activeNodes.length > 1) {
        const linkDist = 135;
        const linkDistSq = linkDist * linkDist;
        ctx.lineWidth = 0.85;
        for (let i = 0; i < activeNodes.length; i++) {
          const a = activeNodes[i];
          for (let j = i + 1; j < activeNodes.length; j++) {
            const b = activeNodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < linkDistSq) {
              const fade = 1 - Math.sqrt(dSq) / linkDist;
              const lineAlpha = Math.min(a.energy, b.energy) * fade * 0.44;
              if (lineAlpha > 0.015) {
                ctx.strokeStyle = isDark
                  ? `rgba(60, 230, 166, ${lineAlpha.toFixed(3)})`
                  : `rgba(11, 143, 99, ${lineAlpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    const startAnimation = () => {
      if (animating) return;
      animating = true;
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
      if (!document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    const stopAnimation = () => {
      animating = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };

    const onResize = () => {
      resize();
      if (motionMq.matches) drawStatic();
    };

    const onVisibility = () => {
      if (!animating) return;
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        rafId = requestAnimationFrame(render);
      }
    };

    const onMotionChange = () => {
      if (motionMq.matches) {
        stopAnimation();
        drawStatic();
      } else {
        startAnimation();
      }
    };

    resize();
    if (motionMq.matches) {
      drawStatic();
    } else {
      startAnimation();
    }

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    motionMq.addEventListener("change", onMotionChange);

    return () => {
      drawStaticRef.current = null;
      stopAnimation();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionMq.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}
