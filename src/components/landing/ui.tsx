import type { ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Shared landing-page building blocks (buttons, section headings, badges). */

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lingrow-primary focus-visible:ring-offset-2 focus-visible:ring-offset-lingrow-bg";

export function PrimaryLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-lingrow-primary px-6 text-sm font-bold text-lingrow-on-primary shadow-lg shadow-lingrow-primary/20 transition-colors hover:bg-lingrow-primary-hover active:bg-lingrow-primary-active",
        FOCUS,
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function OutlineLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/15 px-6 text-sm font-semibold text-white transition-colors hover:border-lingrow-primary/60 hover:bg-white/5",
        FOCUS,
        className,
      )}
    >
      {children}
    </a>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-lingrow-primary/25 bg-lingrow-orange-soft px-3 py-1 text-xs font-semibold text-lingrow-primary-hover">
      {children}
    </span>
  );
}

/** Section title with the small orange bar above it. */
export function SectionHeading({
  id,
  children,
  align = "center",
}: {
  id: string;
  children: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <div className={cn("grid gap-4", align === "center" && "justify-items-center text-center")}>
      <span aria-hidden className="h-[3px] w-8 rounded-full bg-lingrow-primary" />
      <h2
        id={id}
        className="max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-tight text-balance text-lingrow-heading sm:text-4xl"
      >
        {children}
      </h2>
    </div>
  );
}

export const landingFocus = FOCUS;
