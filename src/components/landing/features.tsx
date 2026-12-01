import { useTranslations } from "next-intl";
import { BrainCircuit, CloudUpload, Layers, TrendingUp, type LucideIcon } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/ui";

const FEATURES: {
  key: "flashcards" | "learn" | "import" | "progress";
  icon: LucideIcon;
  /** Icon tile colours */
  tile: string;
}[] = [
  { key: "flashcards", icon: Layers, tile: "bg-lingrow-orange-soft text-lingrow-primary-hover" },
  { key: "learn", icon: BrainCircuit, tile: "bg-lingrow-navy/60 text-[#93b4ff]" },
  { key: "import", icon: CloudUpload, tile: "bg-lingrow-orange-soft text-lingrow-primary-hover" },
  { key: "progress", icon: TrendingUp, tile: "bg-lingrow-navy/60 text-[#93b4ff]" },
];

export function Features() {
  const t = useTranslations("landing");
  return (
    <section
      id="imkoniyatlar"
      aria-labelledby="features-title"
      className="scroll-mt-20 bg-lingrow-bg-alt py-24 md:py-28"
    >
      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 sm:px-6">
        <Reveal>
          <SectionHeading id="features-title" align="left">
            {t("featuresTitle")}
          </SectionHeading>
        </Reveal>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ key, icon: Icon, tile }, i) => (
            <li key={key}>
              <Reveal
                delay={i * 0.06}
                className="grid h-full content-start gap-4 rounded-2xl border border-lingrow-border bg-lingrow-card p-6 transition-all duration-200 hover:-translate-y-1 hover:border-lingrow-primary/40"
              >
                <span className={`grid size-12 place-items-center rounded-xl ${tile}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-lg font-bold text-white">{t(`featureItems.${key}.title`)}</h3>
                <p className="text-sm leading-relaxed text-lingrow-text">
                  {t(`featureItems.${key}.text`)}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
