"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const MAX_TILT_DEG = 8;
const MAX_GLOW_PX = 60;

/**
 * Wraps a mockup window: tilts it towards the cursor, moves the orange glow behind it and a soft
 * spotlight inside it. Pointer moves are batched with requestAnimationFrame and only CSS
 * variables feeding transforms/opacity change, so nothing triggers layout.
 * Tilt runs only with a fine hover pointer (not on touch screens) and without reduced motion.
 */
export function TiltFrame({
  children,
  tilted,
  maxTilt = MAX_TILT_DEG,
  className,
}: {
  children: ReactNode;
  /** Resting angle like the hero window (about -6deg); flat otherwise */
  tilted?: boolean;
  /** Largest cursor tilt in degrees; the glow drift scales with it */
  maxTilt?: number;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!enabled || e.pointerType !== "mouse") return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width; // 0..1
      const py = (clientY - rect.top) / rect.height;
      el.style.setProperty("--tilt-ry", `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
      el.style.setProperty("--tilt-rx", `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
      const glow = (MAX_GLOW_PX * maxTilt) / MAX_TILT_DEG;
      el.style.setProperty("--glow-x", `${((px - 0.5) * glow).toFixed(1)}px`);
      el.style.setProperty("--glow-y", `${((py - 0.5) * glow).toFixed(1)}px`);
      el.style.setProperty("--spot-x", `${(clientX - rect.left).toFixed(0)}px`);
      el.style.setProperty("--spot-y", `${(clientY - rect.top).toFixed(0)}px`);
      el.dataset.active = "true";
    });
  }

  function onPointerLeave() {
    cancelAnimationFrame(frameRef.current);
    const el = rootRef.current;
    if (!el) return;
    el.style.setProperty("--glow-x", "0px");
    el.style.setProperty("--glow-y", "0px");
    el.style.setProperty("--tilt-rx", "0deg");
    el.style.setProperty("--tilt-ry", "0deg");
    delete el.dataset.active;
  }

  return (
    <div
      ref={rootRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        "group/tilt relative [--glow-x:0px] [--glow-y:0px] [--spot-x:50%] [--spot-y:50%] [--tilt-rx:0deg] [--tilt-ry:0deg]",
        tilted
          ? "md:[--base-rx:5deg] md:[--base-ry:-6deg] md:[--base-rz:-2deg]"
          : "[--base-rx:0deg] [--base-ry:0deg] [--base-rz:0deg]",
        className,
      )}
    >
      {/* Orange + navy glow that drifts with the cursor */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 [transform:translate3d(var(--glow-x),var(--glow-y),0)] rounded-[3rem] bg-[radial-gradient(60%_60%_at_70%_40%,rgb(255_106_19/0.35),transparent_70%),radial-gradient(60%_60%_at_25%_75%,rgb(30_58_138/0.7),transparent_70%)] blur-2xl transition-transform duration-300 ease-out"
      />
      <div className="relative [transform:perspective(1000px)_rotateX(calc(var(--base-rx,0deg)_+_var(--tilt-rx)))_rotateY(calc(var(--base-ry,0deg)_+_var(--tilt-ry)))_rotate(var(--base-rz,0deg))] transition-transform duration-500 ease-out [transform-style:preserve-3d] group-data-[active]/tilt:duration-150">
        {children}
        {/* Soft spotlight under the cursor */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-0 transition-opacity duration-300 group-data-[active]/tilt:opacity-100"
        >
          <div className="absolute top-0 left-0 size-72 [transform:translate(calc(var(--spot-x)_-_50%),calc(var(--spot-y)_-_50%))] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.04),transparent_70%)]" />
        </div>
      </div>
    </div>
  );
}
