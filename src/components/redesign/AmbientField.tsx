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
 * - Sparse obsidian dot-lattice with soft drift
 * - Pointer attracts subtle emerald synaptic filaments (local neighborhood only)
 * - Scroll velocity sends a whisper-soft vertical wave through the lattice
 * - Pauses off-tab and falls back cleanly under prefers-reduced-motion
 */
type Props = {
  theme: "dark" | "light";
};

export default function AmbientField({ theme }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<"dark" | "light">(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let nodes: NodePoint[] = [];
    let scrollEnergy = 0;
    let lastScrollY = window.scrollY;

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
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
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
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.baseX, n.baseY, n.radius * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();

    if (reducedMotion) {
      drawStatic();
      const onStaticResize = () => {
        resize();
        drawStatic();
      };
      window.addEventListener("resize", onStaticResize);
      return () => {
        window.removeEventListener("resize", onStaticResize);
      };
    }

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
      const t = time * 0.0006;
      pointer.x += (pointer.tx - pointer.x) * 0.085;
      pointer.y += (pointer.ty - pointer.y) * 0.085;
      scrollEnergy *= 0.93;

      ctx.clearRect(0, 0, width, height);

      const influence = 210;
      const influenceSq = influence * influence;
      const activeNodes: { x: number; y: number; energy: number }[] = [];
      const scrollWaveOffset = window.scrollY * 0.0055;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const driftX = Math.sin(t + n.phase) * (4 + scrollEnergy * 5);
        const waveY =
          Math.sin(n.baseX * 0.009 + scrollWaveOffset + t) *
          scrollEnergy *
          14;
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

        const isDark = themeRef.current === "dark";
        const alpha = 0.08 + energy * 0.65 + scrollEnergy * 0.06;
        if (energy > 0.04) {
          activeNodes.push({ x: n.x, y: n.y, energy });
          ctx.fillStyle = isDark
            ? `rgba(60, 230, 166, ${Math.min(0.88, alpha).toFixed(3)})`
            : `rgba(11, 143, 99, ${Math.min(0.82, alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius + energy * 1.25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${Math.min(0.28, alpha).toFixed(3)})`
            : `rgba(18, 20, 23, ${Math.min(0.24, alpha * 1.25).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius * 0.78, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Synaptic filaments ONLY among pointer-energized nodes (fast O(k^2), tiny k)
      if (activeNodes.length > 1) {
        const isDark = themeRef.current === "dark";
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

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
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
