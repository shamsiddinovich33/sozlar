import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { LOCALE_TAGS, isLocale } from "@/i18n/config";
import { LEGAL_UPDATED } from "@/lib/legal";

/** Paragraphs are separated by a blank line; a paragraph of "• " lines becomes a list. */
function LegalText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n\n").map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("• "))) {
          return (
            <ul key={i} className="grid list-disc gap-1.5 pl-5 marker:text-lingrow-primary">
              {lines.map((l, j) => (
                <li key={j}>{l.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{block}</p>;
      })}
    </>
  );
}

/**
 * Shared layout of the privacy policy and terms: landing navbar and footer, title, last
 * update and numbered sections (text from the "legal" messages).
 */
export async function LegalPage({
  title,
  intro,
  sections,
  contact,
}: {
  title: string;
  intro: string;
  sections: { id: string; title: string; text: string }[];
  /** Last section: how to reach us */
  contact: ReactNode;
}) {
  const [t, locale] = await Promise.all([getTranslations("legal"), getLocale()]);
  const updated = new Intl.DateTimeFormat(isLocale(locale) ? LOCALE_TAGS[locale] : undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(LEGAL_UPDATED);

  return (
    <div className="dark min-h-dvh bg-lingrow-bg text-lingrow-text">
      <Navbar />
      <main id="main" className="mx-auto grid max-w-3xl gap-10 px-4 pt-10 pb-20 sm:px-6 sm:pt-16">
        <header className="grid gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{title}</h1>
          <p className="text-sm text-lingrow-subtle">{t("updated", { date: updated })}</p>
          <p className="text-base leading-relaxed">{intro}</p>
        </header>
        <nav
          aria-label={t("contents")}
          className="rounded-2xl border border-lingrow-border bg-lingrow-card p-5"
        >
          <ol className="grid list-decimal gap-1.5 pl-5 text-sm marker:text-lingrow-subtle">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-lingrow-text hover:text-white hover:underline">
                  {s.title}
                </a>
              </li>
            ))}
            <li>
              <a href="#contact" className="text-lingrow-text hover:text-white hover:underline">
                {t("contactTitle")}
              </a>
            </li>
          </ol>
        </nav>
        {sections.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-title`}
            className="grid scroll-mt-24 gap-3 leading-relaxed"
          >
            <h2 id={`${s.id}-title`} className="text-xl font-bold text-white">
              {i + 1}. {s.title}
            </h2>
            <LegalText text={s.text} />
          </section>
        ))}
        <section
          id="contact"
          aria-labelledby="contact-title"
          className="grid scroll-mt-24 gap-3 leading-relaxed"
        >
          <h2 id="contact-title" className="text-xl font-bold text-white">
            {sections.length + 1}. {t("contactTitle")}
          </h2>
          {contact}
        </section>
      </main>
      <Footer />
    </div>
  );
}
