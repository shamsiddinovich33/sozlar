import type { ReactNode } from "react";

/**
 * The auth form card: heading, subtitle and content. Slides in on load, then its parts follow
 * one after another (CSS, skipped with reduced motion).
 */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="w-full max-w-[420px] rounded-[20px] border border-lingrow-border bg-lingrow-card/90 p-6 shadow-[0_24px_64px_rgb(0_0_0/0.45)] backdrop-blur-sm motion-safe:animate-[lingrow-auth-in_0.3s_ease-out_backwards] sm:p-8">
      <div className="lingrow-stagger grid gap-5">
        <div className="grid gap-1.5">
          <h1 className="text-2xl font-extrabold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="text-sm text-lingrow-text">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
