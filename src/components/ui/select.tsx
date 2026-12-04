"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { motion, useDragControls, useReducedMotion, type PanInfo } from "framer-motion";
import { Dialog, Popover } from "radix-ui";
import { Check, ChevronDown, Search, type LucideIcon } from "lucide-react";

import { CodeBadge } from "@/components/ui/code-badge";
import { useIsMobile } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
  /** Short code shown in a badge (e.g. "EN") */
  badge?: string;
  description?: string;
  /** Language and direction of the label (e.g. Arabic is "rtl") */
  lang?: string;
  dir?: "ltr" | "rtl";
  /** Draws a thin divider under this option (e.g. after "Any language") */
  dividerAfter?: boolean;
  /** Shows the value in the muted placeholder colour (e.g. "Any language") */
  muted?: boolean;
  /** Extra words the search matches (e.g. "Russian", "rus" for "Русский") */
  keywords?: readonly string[];
};

export type SelectProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: readonly SelectOption<T>[];
  /** Visible label above the trigger */
  label?: string;
  placeholder?: string;
  searchable?: boolean;
  size?: "sm" | "md";
  disabled?: boolean;
  error?: boolean;
  /** Adds a hidden input so native form submits get the value */
  name?: string;
  className?: string;
  triggerClassName?: string;
};

const TYPEAHEAD_RESET_MS = 600;
const SWIPE_CLOSE_PX = 100;

function normalize(text: string) {
  return text
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "");
}

/** Badge or icon in front of a label. */
function OptionLead<T extends string>({
  option,
  selected,
}: {
  option: SelectOption<T>;
  selected: boolean;
}) {
  if (option.badge) return <CodeBadge code={option.badge} selected={selected} />;
  if (option.icon) {
    const Icon = option.icon;
    return (
      <Icon
        aria-hidden
        className={cn("size-4 shrink-0", selected ? "text-lingrow-primary" : "text-lingrow-text")}
      />
    );
  }
  return null;
}

/**
 * The open list: optional search box, options with keyboard navigation (↑/↓, Home/End,
 * Enter/Space, typeahead, Tab closes). Focus stays on the search box or the listbox itself
 * and the active option is announced through aria-activedescendant.
 */
function OptionList<T extends string>({
  options,
  value,
  onSelect,
  onClose,
  searchable,
  listboxId,
  labelId,
  label,
  tall,
}: {
  options: readonly SelectOption<T>[];
  value: T;
  onSelect: (value: T) => void;
  onClose: () => void;
  searchable: boolean;
  listboxId: string;
  labelId?: string;
  label?: string;
  /** 48px rows (bottom sheet) */
  tall: boolean;
}) {
  const t = useTranslations("common");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typeahead = useRef({ text: "", at: 0 });

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return options;
    return options.filter((o) =>
      [o.label, o.badge ?? "", o.value, ...(o.keywords ?? [])].some((field) =>
        normalize(field).includes(q),
      ),
    );
  }, [options, query]);

  const selectedIndex = filtered.findIndex((o) => o.value === value);
  const [active, setActive] = useState(Math.max(0, selectedIndex));
  const activeIndex = Math.min(active, filtered.length - 1);

  useEffect(() => {
    (searchable ? inputRef.current : listRef.current)?.focus({ preventScroll: true });
  }, [searchable]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function onKeyDown(e: KeyboardEvent) {
    const last = filtered.length - 1;
    const option = filtered[activeIndex];
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive(activeIndex >= last ? 0 : activeIndex + 1);
        return;
      case "ArrowUp":
        e.preventDefault();
        setActive(activeIndex <= 0 ? last : activeIndex - 1);
        return;
      case "Home":
        if (searchable) return;
        e.preventDefault();
        setActive(0);
        return;
      case "End":
        if (searchable) return;
        e.preventDefault();
        setActive(last);
        return;
      case "Enter":
        e.preventDefault();
        if (option) onSelect(option.value);
        return;
      case " ":
        if (searchable) return;
        e.preventDefault();
        if (option) onSelect(option.value);
        return;
      case "Tab":
        e.preventDefault();
        onClose();
        return;
    }
    // Typeahead: typed letters jump to the next option starting with them.
    if (!searchable && e.key.length === 1 && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const now = Date.now();
      const buffer = now - typeahead.current.at > TYPEAHEAD_RESET_MS ? "" : typeahead.current.text;
      const text = buffer + normalize(e.key);
      typeahead.current = { text, at: now };
      const order = [...filtered.keys()].map(
        (i) => (activeIndex + (text.length > 1 ? 0 : 1) + i) % filtered.length,
      );
      const match = order.find((i) => normalize(filtered[i]!.label).startsWith(text));
      if (match !== undefined) setActive(match);
    }
  }

  const activeId = filtered[activeIndex] ? `${listboxId}-${activeIndex}` : undefined;

  return (
    <div className="flex min-h-0 flex-col gap-1.5">
      {searchable && (
        <div className="relative shrink-0">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-lingrow-subtle"
            aria-hidden
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded
            aria-controls={listboxId}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            aria-label={t("searchPlaceholder")}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={t("searchPlaceholder")}
            className="h-9 w-full rounded-lg border border-white/10 bg-lingrow-bg-alt pr-3 pl-9 text-sm text-white outline-none placeholder:text-lingrow-muted focus:border-lingrow-primary/60"
          />
        </div>
      )}
      <div
        ref={listRef}
        id={listboxId}
        role="listbox"
        tabIndex={searchable ? -1 : 0}
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : label}
        aria-activedescendant={searchable ? undefined : activeId}
        onKeyDown={searchable ? undefined : onKeyDown}
        className="lingrow-scroll grid min-h-0 gap-0.5 overflow-y-auto overscroll-contain outline-none"
      >
        {filtered.length === 0 && (
          <p className="px-2.5 py-3 text-sm text-lingrow-subtle">{t("nothingFound")}</p>
        )}
        {filtered.map((option, i) => {
          const selected = option.value === value;
          const isActive = i === activeIndex;
          return (
            <div key={option.value} className="grid gap-0.5">
              <div
                id={`${listboxId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={selected}
                lang={option.lang}
                dir={option.dir}
                onMouseMove={() => !isActive && setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelect(option.value)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm text-slate-200 select-none",
                  tall ? "min-h-12" : "min-h-[38px]",
                  option.description && "py-1.5",
                  selected && "bg-lingrow-primary/[0.12] text-white",
                  isActive && !selected && "bg-white/[0.05]",
                  isActive && selected && "ring-1 ring-lingrow-primary/50",
                )}
              >
                <OptionLead option={option} selected={selected} />
                <span className="grid min-w-0 flex-1">
                  <span className="truncate">{option.label}</span>
                  {option.description && (
                    <span className="truncate text-xs text-lingrow-subtle">
                      {option.description}
                    </span>
                  )}
                </span>
                {selected && <Check className="size-4 shrink-0 text-lingrow-primary" aria-hidden />}
              </div>
              {option.dividerAfter && (
                <div role="separator" aria-hidden className="mx-1 my-1 h-px bg-white/[0.08]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Lingrow select: a styled trigger and a listbox popover (bottom sheet on phones), replacing
 * the native <select>. Controlled through `value` / `onChange`; `name` adds a hidden input.
 */
export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  placeholder,
  searchable = false,
  size = "md",
  disabled = false,
  error = false,
  name,
  className,
  triggerClassName,
}: SelectProps<T>) {
  const mobile = useIsMobile();
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const [open, setOpen] = useState(false);
  const id = useId();
  const labelId = label ? `${id}-label` : undefined;
  const valueId = `${id}-value`;
  const listboxId = `${id}-listbox`;
  const selected = options.find((o) => o.value === value);

  function select(next: T) {
    setOpen(false);
    if (next !== value) onChange(next);
  }

  const trigger: ReactNode = (
    <button
      type="button"
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={open ? listboxId : undefined}
      aria-labelledby={[labelId, valueId].filter(Boolean).join(" ")}
      data-invalid={error || undefined}
      onKeyDown={(e) => {
        if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          e.preventDefault();
          setOpen(true);
        }
      }}
      className={cn(
        "group/select flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-white/10 bg-lingrow-bg-alt px-3 text-left text-sm font-medium text-white transition-[border-color,box-shadow] duration-150 outline-none hover:border-white/[0.18] focus-visible:border-lingrow-primary focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/20 disabled:cursor-not-allowed disabled:opacity-50 aria-expanded:border-lingrow-primary aria-expanded:ring-[3px] aria-expanded:ring-lingrow-primary/20 data-[invalid]:border-red-400 motion-reduce:transition-none",
        size === "md" ? "h-11" : "h-9",
        triggerClassName,
      )}
    >
      <span id={valueId} className="flex min-w-0 items-center gap-2">
        {selected && <OptionLead option={selected} selected={false} />}
        <span
          lang={selected?.lang}
          dir={selected?.dir}
          className={cn("truncate", (!selected || selected.muted) && "text-lingrow-text")}
        >
          {selected?.label ?? placeholder}
        </span>
      </span>
      <ChevronDown
        className="size-4 shrink-0 text-lingrow-text transition-transform duration-150 group-aria-expanded/select:rotate-180"
        aria-hidden
      />
    </button>
  );

  const list = (
    <OptionList
      options={options}
      value={value}
      onSelect={select}
      onClose={() => setOpen(false)}
      searchable={searchable}
      listboxId={listboxId}
      labelId={labelId}
      label={label ?? placeholder}
      tall={mobile}
    />
  );

  return (
    <div className={cn("grid min-w-0 gap-1.5", className)}>
      {label && (
        <span id={labelId} className="text-xs font-medium text-lingrow-text">
          {label}
        </span>
      )}
      {name && <input type="hidden" name={name} value={value} />}
      {mobile ? (
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <Dialog.Content
              aria-describedby={undefined}
              aria-modal="true"
              onOpenAutoFocus={(e) => e.preventDefault()}
              className="fixed inset-x-0 bottom-0 z-50 duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom"
            >
              <motion.div
                drag={reduceMotion ? false : "y"}
                dragControls={dragControls}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={(_: unknown, info: PanInfo) => {
                  if (info.offset.y > SWIPE_CLOSE_PX || info.velocity.y > 600) setOpen(false);
                }}
                className="flex max-h-[85vh] flex-col gap-2 rounded-t-2xl border-t border-white/[0.08] bg-lingrow-card px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-16px_40px_rgb(0_0_0/0.45)]"
              >
                <div
                  className="touch-none pt-2.5 pb-1"
                  onPointerDown={(e) => dragControls.start(e)}
                >
                  <span aria-hidden className="mx-auto block h-1 w-10 rounded-full bg-white/20" />
                  <Dialog.Title className="mt-3 px-1 text-sm font-semibold text-white">
                    {label ?? placeholder}
                  </Dialog.Title>
                </div>
                {list}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      ) : (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger asChild>{trigger}</Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="start"
              sideOffset={6}
              collisionPadding={8}
              onOpenAutoFocus={(e) => e.preventDefault()}
              aria-labelledby={labelId}
              aria-label={labelId ? undefined : placeholder}
              className="z-50 flex max-h-[min(320px,var(--radix-popover-content-available-height))] min-w-[var(--radix-popover-trigger-width)] origin-[var(--radix-popover-content-transform-origin)] flex-col rounded-xl border border-white/[0.08] bg-lingrow-card p-1.5 shadow-[0_16px_40px_rgb(0_0_0/0.45)] duration-150 outline-none data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96"
            >
              {list}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </div>
  );
}
