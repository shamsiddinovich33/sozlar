import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";

import { authFocus } from "@/components/auth/styles";
import { cn } from "@/lib/utils";

/**
 * Orange submit button of the auth pages. While `loading` it shows a spinner and is disabled;
 * it always fills the card's width, so its size never changes.
 */
export function PrimaryButton({
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { loading?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-lingrow-primary px-4 text-[15px] font-bold text-lingrow-on-primary shadow-[0_8px_24px_color-mix(in_srgb,var(--color-lingrow-primary)_25%,transparent)] transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-px hover:bg-lingrow-primary-hover hover:shadow-[0_12px_32px_color-mix(in_srgb,var(--color-lingrow-primary)_35%,transparent)] active:translate-y-0 active:scale-[0.98] active:bg-lingrow-primary-active disabled:pointer-events-none disabled:opacity-75 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
        authFocus,
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
