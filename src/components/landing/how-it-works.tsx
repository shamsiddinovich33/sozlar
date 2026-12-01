import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

/** Each step sits a little higher than the previous one, like the stairs in the logo. */
const STEPS = [
  { key: "create", lift: "md:mt-8" },
  { key: "review", lift: "md:mt-4" },
  { key: "learn", lift: "md:mt-0" },
] as const;

export function HowItWorks() {
  const t = useTranslations("landing");
  return (
    <section
      id="qanday-ishlaydi"
      aria-labelledby="how-title"
      className="scroll-mt-20 py-24 md:py-28"
    >
      <div className="mx-auto grid max-w-[1200px] gap-14 px-4 sm:px-6">
        <Reveal>
          <SectionHeading id="how-title">{t("howTitle")}</SectionHeading>
        </Reveal>
        <ol className="grid items-start gap-8 md:grid-cols-3 md:gap-14">
          {STEPS.map(({ key, lift }, i) => (
            <li key={key} className={cn("relative", lift)}>
              <Reveal delay={i * 0.1} className="flex items-start gap-4">
                <span
                  aria-hidden
                  className="grid size-12 shrink-0 place-items-center rounded-full border border-lingrow-primary/40 bg-lingrow-orange-soft text-sm font-bold text-lingrow-primary-hover tabular-nums"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="grid gap-1.5">
                  <h3 className="text-base font-bold text-white">
                    <span className="sr-only">{i + 1}. </span>
                    {t(`steps.${key}.title`)}
                  </h3>
                  <p className="text-sm leading-relaxed text-lingrow-text">
                    {t(`steps.${key}.text`)}
                  </p>
                </div>
              </Reveal>
              {i < STEPS.length - 1 && (
                <ArrowRight
                  aria-hidden
                  className="absolute top-3 -right-10 hidden size-6 text-lingrow-subtle md:block"
                />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
