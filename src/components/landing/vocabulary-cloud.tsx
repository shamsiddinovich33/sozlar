"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
  CLOUD_MAX_TAGS,
  CLOUD_MOBILE_COUNT,
  CLOUD_RADIUS,
  CLOUD_TURN_SECONDS,
  CLOUD_WORDS,
} from "@/components/landing/vocabulary-cloud-data";
import { cn } from "@/lib/utils";

const BASE_SPEED = (Math.PI * 2) / CLOUD_TURN_SECONDS; // rad/s
const HOVER_SPEED = BASE_SPEED * 0.2;
const AXIS_TILT = -0.28; // rad: the orbit axis leans slightly towards the viewer
const MAX_TILT = (10 * Math.PI) / 180;
const Y_SQUASH = 0.78; // ellipsoid: flatter than a sphere
const DRAG_RAD_PER_PX = 0.006;
const CORE_IN_MS = 600; // words leave the core after it has appeared
const WORD_STAGGER_MS = 60;
const PARTICLES = 24;

type Breakpoint = "mobile" | "tablet" | "desktop";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Evenly spread points on a unit sphere (Fibonacci / golden-angle spiral). */
function fibonacciSphere(n: number): [number, number, number][] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r];
  });
}

/** Under-damped spring from 0 to 1 (slight overshoot), `t` in seconds. */
function springIn(t: number) {
  return t <= 0 ? 0 : 1 - Math.exp(-6 * t) * Math.cos(9 * t);
}

/** Deterministic pseudo-random numbers so server and client render the same particles. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const PARTICLE_STYLE = (() => {
  const r = seeded(7);
  return Array.from({ length: PARTICLES }, () => {
    const angle = r() * Math.PI * 2;
    const dist = 18 + r() * 30; // % of the box
    // Rounded and as strings: browsers shorten long decimals in styles, which would not match
    // the server-rendered HTML during hydration.
    return {
      left: `${(50 + Math.cos(angle) * dist).toFixed(2)}%`,
      top: `${(50 + Math.sin(angle) * dist * Y_SQUASH).toFixed(2)}%`,
      size: `${1 + Math.round(r() * 2)}px`,
      opacity: (0.15 + r() * 0.3).toFixed(2),
      duration: `${(6 + r() * 8).toFixed(2)}s`,
      delay: `${(-r() * 10).toFixed(2)}s`,
    };
  });
})();

/**
 * Hero illustration: an orange core with English words orbiting it on a slowly turning
 * ellipsoid. Words in front are big, sharp and white; words at the back are small, blurred and
 * muted. Everything moves from one requestAnimationFrame loop writing styles through refs.
 * Hover a word to slow down and see its translation, drag to spin, move the cursor to tilt.
 */
export function VocabularyCloud({
  className,
  maxRadius,
  maxWords,
  srList = true,
}: {
  className?: string;
  /** Caps the orbit radius (px) on every screen size */
  maxRadius?: number;
  /** Caps the number of words */
  maxWords?: number;
  /** Visually hidden list of the words for screen readers */
  srList?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  // Read after mount: the server cannot know the preference, and hydration must match.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduceMotion = mounted && !!prefersReducedMotion;
  const rootRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hoveredRef = useRef(-1);
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 639px)");
    const tablet = window.matchMedia("(max-width: 1023px)");
    const update = () =>
      setBreakpoint(phone.matches ? "mobile" : tablet.matches ? "tablet" : "desktop");
    update();
    phone.addEventListener("change", update);
    tablet.addEventListener("change", update);
    return () => {
      phone.removeEventListener("change", update);
      tablet.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([e]) => e && setWidth(e.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = CLOUD_WORDS.slice(
    0,
    Math.min(maxWords ?? Infinity, breakpoint === "mobile" ? CLOUD_MOBILE_COUNT : Infinity),
  );
  // Leave room for the widest word so nothing spills out of the column.
  const radius = width
    ? Math.max(
        80,
        Math.min(maxRadius ?? CLOUD_RADIUS[breakpoint], CLOUD_RADIUS[breakpoint], width / 2 - 64),
      )
    : 0;

  useEffect(() => {
    const root = rootRef.current;
    if (reduceMotion || !root || !radius) return;
    const n = words.length;
    const points = fibonacciSphere(n);
    const tagLevel = new Array<number>(n).fill(0);
    const section = root.closest("section") ?? root;
    const canTilt =
      breakpoint !== "mobile" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let angle = 0;
    let speed = BASE_SPEED;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let start = -1;
    let last = 0;
    let frame = 0;
    let running = false;
    let onScreen = false;
    let drag: { x: number; time: number; velocity: number } | null = null;

    function step(now: number) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (start < 0) start = now;
      const hovered = hoveredRef.current;

      if (!drag) {
        const target = hovered >= 0 ? HOVER_SPEED : BASE_SPEED;
        speed += (target - speed) * (1 - Math.exp(-dt * 1.6));
        angle += speed * dt;
      }
      const ease = 1 - Math.exp(-dt * 4);
      tiltX += (targetTiltX - tiltX) * ease;
      tiltY += (targetTiltY - tiltY) * ease;

      const a = angle + tiltY;
      const b = AXIS_TILT + tiltX;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const cb = Math.cos(b);
      const sb = Math.sin(b);

      const items = points.map(([x, y, z], i) => {
        const x1 = x * ca + z * sa;
        const z1 = -x * sa + z * ca;
        const y2 = y * cb - z1 * sb;
        const z2 = y * sb + z1 * cb;
        return { i, x: x1, y: y2, depth: (z2 + 1) / 2 };
      });
      const tagged = new Set(
        items
          .filter((it) => it.depth > 0.8)
          .sort((p, q) => q.depth - p.depth)
          .slice(0, CLOUD_MAX_TAGS)
          .map((it) => it.i),
      );
      if (hovered >= 0) tagged.add(hovered);

      for (const it of items) {
        const el = wordRefs.current[it.i];
        const tag = tagRefs.current[it.i];
        if (!el || !tag) continue;
        const t = (now - start - CORE_IN_MS - it.i * WORD_STAGGER_MS) / 1000;
        const out = springIn(t); // 0 at the core → 1 on the orbit
        const isHovered = it.i === hovered;
        const depth = isHovered ? 1 : it.depth;
        const scale = (0.6 + 0.55 * it.depth) * (0.3 + 0.7 * clamp01(out));
        const glow = clamp01((depth - 0.7) / 0.3);

        el.style.transform = `translate3d(${(it.x * radius * out).toFixed(1)}px,${(it.y * radius * Y_SQUASH * out).toFixed(1)}px,0) translate(-50%,-50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = ((0.25 + 0.75 * depth) * clamp01(out * 2.5)).toFixed(3);
        el.style.filter = depth > 0.98 ? "none" : `blur(${(4 * (1 - depth)).toFixed(2)}px)`;
        el.style.color = `color-mix(in srgb, var(--color-lingrow-heading) ${Math.round(depth * 100)}%, var(--color-lingrow-muted))`;
        el.style.textShadow =
          glow > 0
            ? `0 0 18px color-mix(in srgb, var(--color-lingrow-primary) ${Math.round(45 * glow)}%, transparent)`
            : "none";
        el.style.zIndex = String(Math.round(depth * 100) + (isHovered ? 100 : 0));

        const want = tagged.has(it.i) && t > 0.6 ? 1 : 0;
        tagLevel[it.i]! += (want - tagLevel[it.i]!) * (1 - Math.exp(-dt * 8));
        const level = tagLevel[it.i]!;
        tag.style.opacity = level.toFixed(3);
        tag.style.transform = `translateX(-50%) scale(${(0.8 + 0.2 * level).toFixed(3)})`;
      }

      if (ringsRef.current) {
        ringsRef.current.style.transform = `rotateX(${tiltX.toFixed(4)}rad) rotateY(${tiltY.toFixed(4)}rad)`;
      }
      frame = requestAnimationFrame(step);
    }

    function sync() {
      const should = onScreen && !document.hidden;
      if (should && !running) {
        running = true;
        last = 0;
        frame = requestAnimationFrame(step);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(frame);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = !!entry?.isIntersecting;
      sync();
    });
    observer.observe(root);
    document.addEventListener("visibilitychange", sync);

    // Cursor over the hero tilts the cloud a little.
    function onSectionMove(e: PointerEvent) {
      if (!canTilt || e.pointerType !== "mouse") return;
      const rect = section.getBoundingClientRect();
      targetTiltY = ((e.clientX - rect.left) / rect.width - 0.5) * 2 * MAX_TILT;
      targetTiltX = -((e.clientY - rect.top) / rect.height - 0.5) * 2 * MAX_TILT;
    }
    function onSectionLeave() {
      targetTiltX = 0;
      targetTiltY = 0;
    }
    section.addEventListener("pointermove", onSectionMove as EventListener);
    section.addEventListener("pointerleave", onSectionLeave);

    // Drag sideways to spin; the cloud keeps the throw's speed and eases back to its own.
    function onDown(e: PointerEvent) {
      if (e.button !== 0) return;
      drag = { x: e.clientX, time: performance.now(), velocity: 0 };
      root!.setPointerCapture(e.pointerId);
    }
    function onMove(e: PointerEvent) {
      if (!drag) return;
      const now = performance.now();
      const delta = (e.clientX - drag.x) * DRAG_RAD_PER_PX;
      angle += delta;
      const elapsed = Math.max(1, now - drag.time) / 1000;
      drag.velocity = drag.velocity * 0.6 + (delta / elapsed) * 0.4;
      drag.x = e.clientX;
      drag.time = now;
    }
    function onUp() {
      if (!drag) return;
      const idle = performance.now() - drag.time > 120;
      speed = idle ? speed : Math.max(-4, Math.min(4, drag.velocity));
      drag = null;
    }
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      section.removeEventListener("pointermove", onSectionMove as EventListener);
      section.removeEventListener("pointerleave", onSectionLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
    };
    // `words` follows `breakpoint`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion, radius, breakpoint]);

  const ringSize = radius * 2;

  return (
    <div className={cn("relative", className)}>
      {srList && (
        <ul className="sr-only">
          {CLOUD_WORDS.map((w) => (
            <li key={w.word}>
              {w.word} — {w.translation}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={rootRef}
        aria-hidden="true"
        className={cn(
          "relative size-full touch-pan-y bg-transparent select-none [perspective:900px]",
          !reduceMotion && "cursor-grab active:cursor-grabbing",
        )}
      >
        {/* Core */}
        <motion.div
          className="pointer-events-none absolute top-1/2 left-1/2 z-[50] -translate-x-1/2 -translate-y-1/2"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="relative grid place-items-center motion-safe:animate-[lingrow-breathe_4s_ease-in-out_infinite]">
            <span className="absolute size-80 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-lingrow-primary)_12%,transparent),transparent_65%)]" />
            <span className="absolute size-40 rounded-full bg-[radial-gradient(circle,var(--color-lingrow-orange-soft),transparent_70%)] blur-md" />
            <span className="size-24 rounded-full bg-[radial-gradient(circle_at_50%_45%,var(--color-lingrow-primary-hover)_0%,var(--color-lingrow-primary)_34%,transparent_66%)] blur-[1.5px] sm:size-28" />
          </div>
        </motion.div>

        {/* Faint orbit rings, tilted in 3D */}
        {radius > 0 && (
          <div
            ref={ringsRef}
            className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]"
          >
            {["rotateX(74deg) rotateZ(-14deg)", "rotateX(68deg) rotateY(28deg) rotateZ(20deg)"].map(
              (transform, i) => (
                <span
                  key={transform}
                  className="absolute top-1/2 left-1/2 rounded-full border border-lingrow-primary opacity-10"
                  style={{
                    width: ringSize * (i ? 0.82 : 1.05),
                    height: ringSize * (i ? 0.82 : 1.05),
                    transform: `translate(-50%,-50%) ${transform}`,
                  }}
                />
              ),
            )}
          </div>
        )}

        {/* Drifting particles */}
        {PARTICLE_STYLE.map((p, i) => (
          <span
            key={i}
            className="pointer-events-none absolute rounded-full bg-lingrow-primary-hover motion-safe:animate-[lingrow-drift_var(--d)_ease-in-out_infinite]"
            style={
              {
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                opacity: p.opacity,
                animationDelay: p.delay,
                "--d": p.duration,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Words */}
        {words.map((w, i) => {
          // Reduced motion: a still, evenly spaced ring; translations on hover.
          const ringAngle = -Math.PI / 2 + (i / words.length) * Math.PI * 2;
          const staticStyle = reduceMotion
            ? {
                transform: `translate(${(Math.cos(ringAngle) * radius).toFixed(1)}px,${(Math.sin(ringAngle) * radius * Y_SQUASH).toFixed(1)}px) translate(-50%,-50%)`,
                opacity: radius ? 1 : 0,
              }
            : { opacity: 0 };
          return (
            <span
              key={w.word}
              ref={(el) => {
                wordRefs.current[i] = el;
              }}
              onPointerEnter={() => {
                hoveredRef.current = i;
              }}
              onPointerLeave={() => {
                if (hoveredRef.current === i) hoveredRef.current = -1;
              }}
              className={cn(
                "group/word absolute top-1/2 left-1/2 px-1 py-0.5 text-lg font-bold whitespace-nowrap will-change-[transform,opacity,filter] sm:text-xl lg:text-2xl",
                reduceMotion && "text-white",
              )}
              style={staticStyle}
            >
              {w.word}
              <span
                ref={(el) => {
                  tagRefs.current[i] = el;
                }}
                className={cn(
                  "pointer-events-none absolute top-full left-1/2 mt-0.5 rounded-full border border-lingrow-primary/35 bg-lingrow-orange-soft px-2 py-0.5 text-[11px] font-semibold text-lingrow-primary-hover [text-shadow:none]",
                  reduceMotion &&
                    "-translate-x-1/2 opacity-0 transition-opacity duration-200 group-hover/word:opacity-100",
                )}
                style={reduceMotion ? undefined : { opacity: 0, transform: "translateX(-50%)" }}
              >
                {w.translation}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
