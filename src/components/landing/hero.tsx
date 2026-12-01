import { useTranslations } from "next-intl";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";

import { AppMockup } from "@/components/landing/mockup/app-mockup";
import { Reveal } from "@/components/landing/reveal";
import { Badge, OutlineLink, PrimaryLink } from "@/components/landing/ui";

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
        {/* Rises in on load, then floats gently (both CSS, off with reduced motion) */}
        <div className="flex min-w-0 justify-center px-2 motion-safe:animate-[lingrow-rise_0.8s_ease-out_0.1s_both] lg:justify-end">
          <div className="w-full max-w-xl motion-safe:animate-[lingrow-float_6s_ease-in-out_1s_infinite]">
            <AppMockup initialTab="sets" size="hero" />
          </div>
        </div>
      </div>
    </section>
  );
}
