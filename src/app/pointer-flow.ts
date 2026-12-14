/** A damped thread follows the pointer. Only the hovered surface moves. */
export function pointerFlow() {
  const cursor = document.querySelector<HTMLElement>(".cursor")!;
  const paths = document.querySelectorAll<SVGPathElement>(".pointer-wake path");
  const motion = matchMedia(
    "(any-hover: hover) and (prefers-reduced-motion: no-preference)",
  );
  const points = Array.from({ length: 23 }, () => ({ x: 0, y: 0 }));
  const head = points[0];
  let target: HTMLElement | null = null;
  let last = 0,
    frame = 0,
    visible = false;

  function resetTarget() {
    if (target) {
      for (const property of [
        "--pull-x",
        "--pull-y",
        "--hot-x",
        "--hot-y",
        "--pitch",
        "--yaw",
      ])
        target.style.removeProperty(property);
    }
    target = null;
    delete cursor.dataset.over;
  }
  function hide() {
    visible = false;
    cancelAnimationFrame(frame);
    frame = 0;
    cursor.style.opacity = "0";
    paths.forEach((path) => path.removeAttribute("d"));
    resetTarget();
  }
  function flow(now: number) {
    const dt = Math.max(1, Math.min(32, now - last));
    last = now;
    let length = 0;
    const follow = 1 - Math.exp(-dt / 15);
    for (let i = 1; i < points.length; i++) {
      const p = points[i],
        prev = points[i - 1];
      const dx = prev.x - p.x,
        dy = prev.y - p.y;
      p.x += dx * follow;
      p.y += dy * follow;
      length += Math.hypot(dx, dy);
    }
    if (length < 1 || !motion.matches) {
      paths.forEach((path) => path.removeAttribute("d"));
      frame = 0;
      return;
    }
    // Offset each strand perpendicular to the movement, tapering at both ends.
    paths.forEach((path, k) => {
      let d = "M" + head.x + " " + head.y;
      for (let i = 1; i < points.length; i++) {
        const p = points[i],
          q = points[i - 1],
          dx = q.x - p.x,
          dy = q.y - p.y;
        const u = i / (points.length - 1);
        const offset =
          Math.sin(u * Math.PI) *
          Math.sin(u * 7 + now * 0.008 + k * 2.5) *
          Math.min(1, length / 140);
        const scale =
          (offset * (k === 0 ? 3 : 10)) / Math.max(0.5, Math.hypot(dx, dy));
        d += " L" + (p.x + dy * scale) + " " + (p.y - dx * scale);
      }
      path.setAttribute("d", d);
      path.style.opacity = String(
        Math.min(1, length / 85) * (k === 0 ? 0.86 : 0.45),
      );
    });
    frame = requestAnimationFrame(flow);
  }

  function move(event: PointerEvent) {
    if (event.pointerType === "touch" || !motion.matches) return;
    const x = event.clientX,
      y = event.clientY;
    if (!visible)
      points.forEach((p) => {
        p.x = x;
        p.y = y;
      });
    head.x = x;
    head.y = y;
    visible = true;
    cursor.style.opacity = "1";
    cursor.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(flow);
    }
    const element = (event.target as Element).closest<HTMLElement>(
      "a,button,.profilePhoto,h1,h2",
    );
    if (element !== target) {
      resetTarget();
      target = element;
      if (target)
        cursor.dataset.over = target.matches(".film,.profilePhoto")
          ? "picture"
          : target.matches("h1,h2")
            ? "title"
            : "link";
    }
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const rx = (x - rect.left) / Math.max(1, rect.width) - 0.5,
      ry = (y - rect.top) / Math.max(1, rect.height) - 0.5;
    const style = target.style;
    style.setProperty("--hot-x", (rx + 0.5) * 100 + "%");
    style.setProperty("--hot-y", (ry + 0.5) * 100 + "%");
    style.setProperty("--pitch", -ry * 11 + "deg");
    style.setProperty("--yaw", rx * 13 + "deg");
    style.setProperty("--pull-x", rx * 12 + "px");
    style.setProperty("--pull-y", ry * 10 + "px");
  }
  function press() {
    if (!visible || !motion.matches) return;
    cursor.animate(
      [
        { scale: "1" },
        { scale: ".62", offset: 0.24 },
        { scale: "1.24", offset: 0.64 },
        { scale: "1" },
      ],
      { duration: 380, easing: "ease-out" },
    );
  }
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerdown", press);
  document.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  motion.addEventListener("change", hide);
  return () => {
    hide();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", press);
    document.removeEventListener("pointerleave", hide);
    window.removeEventListener("blur", hide);
    motion.removeEventListener("change", hide);
  };
}
