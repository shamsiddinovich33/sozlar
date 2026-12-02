"use client";

import { useEffect, type ComponentProps, type ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "framer-motion";
import { Check, X } from "lucide-react";

import { authInputClass, authLabelClass } from "@/components/auth/styles";
import { FormControl, FormItem, FormLabel, useFormField } from "@/components/ui/form";
import { useMessage } from "@/i18n/use-message";
import { cn } from "@/lib/utils";

export type HintTone = "neutral" | "valid" | "invalid";

/**
 * A labelled auth field for react-hook-form (use inside `<FormField render>`): label (with an
 * optional item on its right), the input — or `children` as a custom control — with an optional
 * icon slot, a hint and the validation error. The label is tied to the input, the hint and the
 * error through `aria-describedby`, and the input gets `aria-invalid` (all via FormControl).
 * On a new error the field shakes once and the message slides in.
 */
export function AuthInput({
  label,
  labelAside,
  hint,
  hintTone = "neutral",
  icon,
  children,
  className,
  ...inputProps
}: ComponentProps<"input"> & {
  label: string;
  labelAside?: ReactNode;
  hint?: ReactNode;
  hintTone?: HintTone;
  /** Trailing icon inside the input */
  icon?: ReactNode;
  /** Custom control instead of the plain input (e.g. PasswordInput) */
  children?: ReactNode;
}) {
  return (
    <FormItem className={cn("content-start gap-1.5", className)}>
      <FieldBody
        label={label}
        labelAside={labelAside}
        hint={hint}
        hintTone={hintTone}
        icon={icon}
        inputProps={inputProps}
      >
        {children}
      </FieldBody>
    </FormItem>
  );
}

function FieldBody({
  label,
  labelAside,
  hint,
  hintTone,
  icon,
  inputProps,
  children,
}: {
  label: string;
  labelAside?: ReactNode;
  hint?: ReactNode;
  hintTone: HintTone;
  icon?: ReactNode;
  inputProps: ComponentProps<"input">;
  children?: ReactNode;
}) {
  const { error, formDescriptionId, formMessageId } = useFormField();
  const { formState } = useFormContext();
  const message = useMessage();
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const errorText = error ? message(String(error.message ?? "")) : null;

  // Shake once whenever a (new) error appears, also on every failed submit.
  useEffect(() => {
    if (!errorText || reduceMotion || !scope.current) return;
    void animate(scope.current, { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.35 });
  }, [errorText, formState.submitCount, reduceMotion, animate, scope]);

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <FormLabel className={cn(authLabelClass, "data-[error=true]:text-red-400")}>
          {label}
        </FormLabel>
        {labelAside}
      </div>
      <div ref={scope} className="relative">
        <FormControl>
          {children ?? (
            <input className={cn(authInputClass, icon ? "pr-10" : undefined)} {...inputProps} />
          )}
        </FormControl>
        {icon && (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-lingrow-subtle">
            {icon}
          </span>
        )}
      </div>
      {hint && (
        <p
          id={formDescriptionId}
          className={cn(
            "flex items-center gap-1 text-xs transition-colors duration-150",
            hintTone === "valid" && "text-emerald-400",
            hintTone === "invalid" && "text-red-400",
            hintTone === "neutral" && "text-lingrow-subtle",
          )}
        >
          {hintTone === "valid" && <Check className="size-3.5" aria-hidden />}
          {hintTone === "invalid" && <X className="size-3.5" aria-hidden />}
          {hint}
        </p>
      )}
      <AnimatePresence initial={false}>
        {errorText && (
          <motion.p
            key={errorText}
            id={formMessageId}
            role="alert"
            className="text-xs font-medium text-red-400"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {errorText}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}
