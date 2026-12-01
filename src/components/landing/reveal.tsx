"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Fades and slides its children in when they scroll into view. Content is visible by default
 * (server render, no JavaScript, reduced motion); only blocks that start below the fold are
 * hidden on mount and revealed when they enter the viewport.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  /** Seconds */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen
    setState("hidden");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setState("shown");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The delay only applies to the reveal itself, not to later hover transitions.
  useEffect(() => {
    if (state !== "shown") return;
    const timer = setTimeout(() => setState("static"), 600 + delay * 1000);
    return () => clearTimeout(timer);
  }, [state, delay]);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-[opacity,transform] duration-500 ease-out",
        className,
        state === "hidden" && "translate-y-6 opacity-0",
      )}
      style={state === "shown" ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
