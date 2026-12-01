import Link from "next/link";
import { useTranslations } from "next-intl";

import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

export function Cta() {
  const t = useTranslations("landing");
  return (
    <section aria-labelledby="cta-title" className="px-4 py-24 sm:px-6 md:py-28">
      <Reveal className="relative mx-auto max-w-[1200px] overflow-hidden rounded-3xl bg-gradient-to-br from-lingrow-cta-from to-lingrow-cta-to px-6 py-14 text-center sm:px-12">
        <span aria-hidden className="absolute -top-16 -left-16 size-56 rounded-full bg-white/10" />
        <span
          aria-hidden
          className="absolute -right-20 -bottom-24 size-72 rounded-full bg-white/10"
        />
        <div className="relative grid justify-items-center gap-4">
          <h2
            id="cta-title"
            className="max-w-2xl text-2xl leading-[1.15] font-extrabold tracking-tight text-balance text-white sm:text-3xl"
          >
            {t("ctaTitle")}
          </h2>
          <p className="text-white">{t("ctaText")}</p>
          <Link
            href="/register"
            className={cn(
              "mt-2 inline-flex h-12 items-center justify-center rounded-xl bg-white px-7 text-sm font-bold text-[#a8360a] shadow-lg transition-colors hover:bg-[#fff4ec]",
              "focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-lingrow-cta-to focus-visible:outline-none",
            )}
          >
            {t("getStarted")}
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
