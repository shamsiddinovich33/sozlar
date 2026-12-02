import { useTranslations } from "next-intl";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { Badge, OutlineLink, PrimaryLink } from "@/components/landing/ui";
import { VocabularyCloud } from "@/components/landing/vocabulary-cloud";

export function Hero() {
  const t = useTranslations("landing.hero");
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-14 px-4 pt-12 pb-20 sm:px-6 md:pt-20 md:pb-28 lg:grid-cols-[1.05fr_1fr]">
        <Reveal className="grid min-w-0 gap-6 text-center lg:text-left">
          <div className="flex justify-center lg:justify-start">
            <Badge>
              <Sparkles className="size-3.5" aria-hidden />
              {t("badge")}
            </Badge>
          </div>
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
            {t("title")}
          </h1>
          <p className="mx-auto max-w-xl text-lg text-lingrow-text lg:mx-0">{t("text")}</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <PrimaryLink href="/register">
              {t("cta")}
              <ArrowRight className="size-4" aria-hidden />
            </PrimaryLink>
            <OutlineLink href="#qanday-ishlaydi">
              <PlayCircle className="size-4" aria-hidden />
              {t("how")}
            </OutlineLink>
          </div>
        </Reveal>
        {/* Decorative orbiting vocabulary (fixed height per breakpoint, so nothing jumps) */}
        <VocabularyCloud className="h-[20rem] w-full min-w-0 sm:h-[24rem] lg:h-[32rem]" />
      </div>
    </section>
  );
}
