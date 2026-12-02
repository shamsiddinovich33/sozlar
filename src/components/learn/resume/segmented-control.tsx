"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { useRadioKeys } from "@/components/learn/resume/use-radio-keys";
import { cn } from "@/lib/utils";

/** Two or more options in a pill with an orange highlight that slides to the selected one. */
export function SegmentedControl<T extends string>({
  labelledBy,
  options,
  value,
  onChange,
}: {
  labelledBy: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const { onKeyDown, setRef } = useRadioKeys(
    options.map((o) => o.value),
    value,
    onChange,
  );
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-white/[0.08] bg-lingrow-bg-alt p-1"
    >
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            ref={setRef(i)}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative h-9 cursor-pointer rounded-lg px-2 text-xs font-semibold transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none sm:text-[13px]",
              selected ? "text-lingrow-on-primary" : "text-lingrow-text hover:text-white",
            )}
          >
            {selected && (
              <motion.span
                layoutId={`${id}-highlight`}
                aria-hidden
                className="absolute inset-0 rounded-lg bg-lingrow-primary"
                transition={
                  reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }
                }
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
