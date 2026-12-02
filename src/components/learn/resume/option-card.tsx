"use client";

import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";

import { useRadioKeys } from "@/components/learn/resume/use-radio-keys";
import { cn } from "@/lib/utils";

export type OptionCardItem<T extends string> = {
  value: T;
  icon: LucideIcon;
  title: string;
  description: string;
};

/** One selectable card (role="radio"); used inside OptionCardGroup. */
export function OptionCard<T extends string>({
  item,
  selected,
  onSelect,
  buttonRef,
}: {
  item: OptionCardItem<T>;
  selected: boolean;
  onSelect: () => void;
  buttonRef: (el: HTMLElement | null) => void;
}) {
  const Icon = item.icon;
  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      className={cn(
        "relative flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-[border-color,background-color] duration-150 focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none motion-reduce:transition-none",
        selected
          ? "border-lingrow-primary bg-lingrow-primary/10"
          : "border-white/[0.08] hover:border-white/20 hover:bg-white/[0.03]",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-lg",
          selected
            ? "bg-lingrow-primary/15 text-lingrow-primary"
            : "bg-white/[0.06] text-lingrow-text",
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <span className="grid min-w-0 gap-0.5 pr-6">
        <span className="text-sm font-semibold text-white">{item.title}</span>
        <span className="text-xs text-lingrow-text">{item.description}</span>
      </span>
      {selected && (
        <span
          aria-hidden
          className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-lingrow-primary text-lingrow-on-primary"
        >
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/** Radio group of option cards with arrow-key navigation. */
export function OptionCardGroup<T extends string>({
  labelledBy,
  items,
  value,
  onChange,
}: {
  labelledBy: string;
  items: readonly OptionCardItem<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { onKeyDown, setRef } = useRadioKeys(
    items.map((i) => i.value),
    value,
    onChange,
  );
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      className="grid gap-2"
    >
      {items.map((item, i) => (
        <OptionCard
          key={item.value}
          item={item}
          selected={item.value === value}
          onSelect={() => onChange(item.value)}
          buttonRef={setRef(i)}
        />
      ))}
    </div>
  );
}
