import { useTranslations } from "next-intl";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/ui";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/** Two columns on wide screens; Radix provides aria-expanded and keyboard support. */
const COLUMNS = [
  ["free", "learn", "import"],
  ["privacy", "mobile"],
] as const;

export function Faq() {
  const t = useTranslations("landing");
  return (
    <section
      id="savollar"
      aria-labelledby="faq-title"
      className="scroll-mt-20 bg-lingrow-bg-alt py-24 md:py-28"
    >
      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 sm:px-6">
        <Reveal>
          <SectionHeading id="faq-title">{t("faqTitle")}</SectionHeading>
        </Reveal>
        <Reveal className="grid items-start gap-3 md:grid-cols-2 md:gap-4">
          {COLUMNS.map((keys) => (
            <Accordion key={keys[0]} type="single" collapsible className="grid gap-3 md:gap-4">
              {keys.map((key) => (
                <AccordionItem
                  key={key}
                  value={key}
                  className="rounded-xl border border-lingrow-border bg-lingrow-card px-5 transition-colors last:border-b data-[state=open]:border-lingrow-primary/40"
                >
                  <AccordionTrigger className="text-sm text-white hover:text-lingrow-primary-hover focus-visible:ring-lingrow-primary/60 [&>svg]:text-lingrow-text">
                    {t(`faq.${key}.q`)}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-lingrow-text">
                    {t(`faq.${key}.a`)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
