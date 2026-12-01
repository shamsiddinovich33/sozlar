import type { SVGProps } from "react";

import { cn } from "@/lib/utils";

/** Path data of the Lingrow mark (an orange speech bubble around navy stairs). */
export const LINGROW_MARK_VIEWBOX = "535 352 860 860";
export const LINGROW_BUBBLE_PATH =
  "M965 362A414 414 0 1 0 1325 983H729A314 314 0 0 1 965 462Z M632 1018L555 1190L750 1125Z";
export const LINGROW_STAIRS_PATH =
  "M815 948V855H910V760H1005V665H1102V570H1198V475H1296V380H1378V776A414 414 0 0 1 1341 948Z";

export const LINGROW_ORANGE = "#FF6A13";
export const LINGROW_NAVY = "#0F1F4B";

export type LogoVariant = "light" | "dark" | "auto";

/**
 * The Lingrow mark. The navy stairs vanish on dark backgrounds, so `variant="dark"` draws them
 * white; `"auto"` follows the app theme (navy in light mode, white in dark mode).
 */
export function LingrowMark({
  variant = "auto",
  title,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { variant?: LogoVariant; title?: string }) {
  return (
    <svg
      viewBox={LINGROW_MARK_VIEWBOX}
      className={className}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      focusable="false"
      {...props}
    >
      {title && <title>{title}</title>}
      <path fill={LINGROW_ORANGE} d={LINGROW_BUBBLE_PATH} />
      <path
        d={LINGROW_STAIRS_PATH}
        className={cn(
          variant === "dark" && "fill-white",
          variant === "light" && "fill-[#0F1F4B]",
          variant === "auto" && "fill-[#0F1F4B] dark:fill-white",
        )}
      />
    </svg>
  );
}
