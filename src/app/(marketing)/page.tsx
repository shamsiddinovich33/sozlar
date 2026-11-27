import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BrainCircuit, ClipboardPaste, Layers, TrendingUp, type LucideIcon } from "lucide-react";

import { DemoFlashcard } from "@/components/flashcard/demo-flashcard";
import { Faq } from "@/components/landing/faq";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: { absolute: t("homeTitle") }, alternates: { canonical: "/" } };
}

const FEATURES: { icon: LucideIcon; key: "flashcards" | "learn" | "import" | "progress" }[] = [
  { icon: Layers, key: "flashcards" },
  { icon: BrainCircuit, key: "learn" },
  { icon: ClipboardPaste, key: "import" },
  { icon: TrendingUp, key: "progress" },
];

const STEPS = ["create", "review", "learn"] as const;

export default async function HomePage() {
  const t = await getTranslations("landing");
  return (
    <>
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
          <div className="grid gap-6 text-center lg:text-left">
            <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {t.rich("heroTitle", {
                brand: (chunks) => <span className="text-brand-text">{chunks}</span>,
                accent: (chunks) => (
                  <span className="text-amber-700 dark:text-accent-yellow">{chunks}</span>
                ),
              })}
            </h1>
            <p className="mx-auto max-w-xl text-lg text-muted-foreground lg:mx-0">
              {t("heroText")}
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild variant="cta" size="lg">
                <Link href="/register">{t("getStarted")}</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/login">{t("signIn")}</Link>
              </Button>
            </div>
          </div>
          <div className="flex justify-center">
            <DemoFlashcard />
          </div>
        </section>

        {/* Features */}
        <section
          id="imkoniyatlar"
          aria-labelledby="features-title"
          className="scroll-mt-20 bg-secondary/40 py-16 md:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2
              id="features-title"
              className="text-center text-3xl font-bold tracking-tight sm:text-4xl"
            >
              {t("featuresTitle")}
            </h2>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, key }) => (
                <li
                  key={key}
                  className="rounded-xl bg-card p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1"
                >
                  <span className="grid size-12 place-items-center rounded-xl bg-brand/15 text-brand-text">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{t(`features.${key}.title`)}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{t(`features.${key}.text`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section
          id="qanday-ishlaydi"
          aria-labelledby="how-title"
          className="scroll-mt-20 py-16 md:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2
              id="how-title"
              className="text-center text-3xl font-bold tracking-tight sm:text-4xl"
            >
              {t("howTitle")}
            </h2>
            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step} className="grid justify-items-center gap-3 text-center">
                  <span
                    aria-hidden
                    className="grid size-12 place-items-center rounded-full bg-accent-yellow text-lg font-bold text-navy"
                  >
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-semibold">{t(`steps.${step}.title`)}</h3>
                  <p className="max-w-xs text-sm text-muted-foreground">
                    {t(`steps.${step}.text`)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="savollar"
          aria-labelledby="faq-title"
          className="scroll-mt-20 bg-secondary/40 py-16 md:py-24"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2
              id="faq-title"
              className="text-center text-3xl font-bold tracking-tight sm:text-4xl"
            >
              {t("faqTitle")}
            </h2>
            <div className="mt-10 rounded-xl bg-card px-6 py-2">
              <Faq />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 text-center md:py-24">
          <div className="mx-auto grid max-w-2xl justify-items-center gap-6 px-4">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("ctaTitle")}</h2>
            <p className="text-muted-foreground">{t("ctaText")}</p>
            <Button asChild variant="cta" size="lg">
              <Link href="/register">{t("getStarted")}</Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
