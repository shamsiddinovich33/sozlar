"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";

import { authInputClass } from "@/components/auth/styles";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

/**
 * Password field with a show/hide toggle. `variant="lingrow"` is the auth-page look; the
 * default follows the app theme (profile, private sets).
 */
export function PasswordInput({
  className,
  variant = "default",
  ...props
}: Omit<ComponentProps<"input">, "type"> & { variant?: "default" | "lingrow" }) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);
  const lingrow = variant === "lingrow";
  return (
    <div className="relative">
      {lingrow ? (
        <input
          type={visible ? "text" : "password"}
          className={cn(authInputClass, "pr-11", className)}
          {...props}
        />
      ) : (
        <Input type={visible ? "text" : "password"} className={cn("pr-11", className)} {...props} />
      )}
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        aria-pressed={visible}
        className={cn(
          "absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md transition-colors focus-visible:outline-none",
          lingrow
            ? "text-lingrow-subtle hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40"
            : "text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
        )}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}
