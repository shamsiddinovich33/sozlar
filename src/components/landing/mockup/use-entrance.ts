"use client";

import { useEffect, useState, type RefObject } from "react";
import { useInView, useReducedMotion } from "framer-motion";

/**
 * Entrance state for blocks that animate in when they first scroll into view.
 * "static": rendered visible (server, no JavaScript, reduced motion, or already on screen);
 * "hidden": waiting below the fold; "entered": in view (animate in, start counters).
 * `inView` keeps tracking visibility so timers can pause off screen.
 */
export function useEntrance(ref: RefObject<Element | null>) {
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { amount: 0.25 });
  const [phase, setPhase] = useState<"static" | "hidden" | "entered">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) {
      setPhase("entered");
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) setPhase("entered");
    else setPhase("hidden");
    // Runs once on mount; later changes come from `inView`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (inView) setPhase((p) => (p === "hidden" ? "entered" : p === "static" ? "entered" : p));
  }, [inView]);

  return { phase, inView, reduceMotion: !!reduceMotion };
}
