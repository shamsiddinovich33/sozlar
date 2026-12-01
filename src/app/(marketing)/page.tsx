import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Cta } from "@/components/landing/cta";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/landing/navbar";
import { StatsSection } from "@/components/landing/stats-section";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: { absolute: t("homeTitle") }, alternates: { canonical: "/" } };
}

/**
 * Landing page. Always dark (its own Lingrow palette); the `dark` class also gives shadcn
 * components inside it (language menu, accordion) their dark tokens.
 */
export default function HomePage() {
  return (
    <div className="dark min-h-dvh bg-lingrow-bg text-lingrow-text">
      <Navbar />
      <main id="main">
        <Hero />
        <Features />
        <HowItWorks />
        <StatsSection />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
