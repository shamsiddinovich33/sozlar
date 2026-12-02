"use client";

import { useEffect, useId, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DropdownMenu as Menu } from "radix-ui";
import { Check, ChevronDown, Globe, Loader2 } from "lucide-react";

import { setLocaleAction } from "@/i18n/actions";
import { LOCALES, LOCALE_NAMES, isLocale, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const triggerClass =
  "group/lang inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-white/10 bg-white/[0.04] px-3 text-[13px] font-bold text-white uppercase transition-[border-color,box-shadow] duration-150 outline-none hover:border-lingrow-primary/45 focus-visible:border-lingrow-primary focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/15 disabled:cursor-wait disabled:opacity-70 data-[state=open]:border-lingrow-primary data-[state=open]:ring-[3px] data-[state=open]:ring-lingrow-primary/15 motion-reduce:transition-none";

const rowClass =
  "group/row flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-slate-200 transition-colors duration-100 outline-none select-none hover:bg-white/[0.05] focus-visible:bg-white/[0.05] focus-visible:outline-1 focus-visible:outline-lingrow-primary/50 data-[highlighted]:bg-white/[0.05] data-[highlighted]:outline-1 data-[highlighted]:outline-lingrow-primary/50 aria-checked:bg-lingrow-primary/[0.12] aria-checked:text-white data-[state=checked]:bg-lingrow-primary/[0.12] data-[state=checked]:text-white";

/** Code badge, native name and the check of one language row. */
function RowContent({ locale, selected }: { locale: Locale; selected: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "grid h-[22px] w-[26px] shrink-0 place-items-center rounded-md border text-[11px] font-semibold uppercase",
          selected
            ? "border-lingrow-primary/35 bg-white/[0.06] text-lingrow-primary-hover"
            : "border-white/[0.08] bg-white/[0.06] text-lingrow-text",
        )}
      >
        {locale}
      </span>
      <span className="min-w-0 flex-1 truncate">{LOCALE_NAMES[locale]}</span>
      {selected && <Check className="size-4 shrink-0 text-lingrow-primary" aria-hidden />}
    </>
  );
}

/** Globe + current code + chevron. The code fades when the language changes. */
function TriggerContent({ current, pending }: { current: Locale; pending: boolean }) {
  const reduceMotion = useReducedMotion();
  return (
    <>
      {pending ? (
        <Loader2 className="size-4 animate-spin text-lingrow-text" aria-hidden />
      ) : (
        <Globe
          className="size-4 text-lingrow-text transition-colors duration-150 group-hover/lang:text-lingrow-primary-hover"
          aria-hidden
        />
      )}
      <span className="relative inline-grid min-w-[2ch]" aria-hidden>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={current}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {current}
          </motion.span>
        </AnimatePresence>
      </span>
      <ChevronDown
        className="size-3 text-lingrow-text transition-transform duration-150 group-aria-expanded/lang:rotate-180 group-data-[state=open]/lang:rotate-180"
        aria-hidden
      />
    </>
  );
}

/**
 * Interface language switcher, shared by the landing navbar and the app top bar.
 * `variant="dropdown"` opens a floating menu; `variant="inline"` (mobile landing menu) opens
 * the same rows in place, full width. Changing the language uses the existing server action
 * (cookie + profile) and refreshes the page.
 */
export function LanguageSwitcher({
  align = "right",
  variant = "dropdown",
  closeOnScroll = false,
  className,
}: {
  align?: "right" | "left";
  variant?: "dropdown" | "inline";
  /** Close the floating menu when the page scrolls (landing page) */
  closeOnScroll?: boolean;
  className?: string;
}) {
  const t = useTranslations("language");
  const rawLocale = useLocale();
  const current: Locale = isLocale(rawLocale) ? rawLocale : LOCALES[0];
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function choose(locale: Locale) {
    setOpen(false);
    if (locale === current) return;
    startTransition(async () => {
      await setLocaleAction(locale);
      router.refresh();
    });
  }

  useEffect(() => {
    if (!open || !closeOnScroll || variant !== "dropdown") return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, [open, closeOnScroll, variant]);

  const label = t("label", { language: LOCALE_NAMES[current] });

  if (variant === "inline") {
    return (
      <InlineSwitcher
        current={current}
        pending={pending}
        open={open}
        setOpen={setOpen}
        choose={choose}
        label={label}
        className={className}
      />
    );
  }

  return (
    <Menu.Root open={open} onOpenChange={setOpen} modal={false}>
      <Menu.Trigger className={cn(triggerClass, className)} aria-label={label} disabled={pending}>
        <TriggerContent current={current} pending={pending} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align={align === "right" ? "end" : "start"}
          sideOffset={8}
          className="z-50 w-[200px] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-xl border border-white/[0.08] bg-lingrow-card/95 p-1.5 shadow-[0_16px_40px_rgb(0_0_0/0.45)] backdrop-blur-md duration-150 ease-out data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1 data-[state=open]:zoom-in-96"
        >
          <Menu.RadioGroup
            value={current}
            onValueChange={(value) => isLocale(value) && choose(value)}
            className="grid gap-0.5"
          >
            {LOCALES.map((locale) => (
              <Menu.RadioItem key={locale} value={locale} lang={locale} className={rowClass}>
                <RowContent locale={locale} selected={locale === current} />
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

/** Mobile-menu version: the rows open in place below the trigger. */
function InlineSwitcher({
  current,
  pending,
  open,
  setOpen,
  choose,
  label,
  className,
}: {
  current: Locale;
  pending: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  choose: (locale: Locale) => void;
  label: string;
  className?: string;
}) {
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = useReducedMotion();

  // Focus the selected row when the list opens.
  useEffect(() => {
    if (open) itemRefs.current[LOCALES.indexOf(current)]?.focus();
  }, [open, current]);

  function close(refocus = true) {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }

  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move) {
      e.preventDefault();
      items[(index + move + items.length) % items.length]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      items[e.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (e.key === "Escape") {
      // Only this list closes, not the surrounding mobile menu.
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        disabled={pending}
        onClick={() => setOpen(!open)}
        className={cn(
          triggerClass,
          "w-full justify-between aria-expanded:border-lingrow-primary aria-expanded:ring-[3px] aria-expanded:ring-lingrow-primary/15",
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          <TriggerContent current={current} pending={pending} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label={label}
            onKeyDown={onMenuKeyDown}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="grid origin-top gap-0.5 rounded-xl border border-white/[0.08] bg-lingrow-card p-1.5"
          >
            {LOCALES.map((locale, i) => (
              <button
                key={locale}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={locale === current}
                lang={locale}
                tabIndex={locale === current ? 0 : -1}
                onClick={() => {
                  choose(locale);
                  triggerRef.current?.focus();
                }}
                className={rowClass}
              >
                <RowContent locale={locale} selected={locale === current} />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
