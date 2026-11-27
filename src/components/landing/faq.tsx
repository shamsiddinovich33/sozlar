import { useTranslations } from "next-intl";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_KEYS = ["free", "learn", "import", "privacy", "mobile"] as const;

export function Faq() {
  const t = useTranslations("landing.faq");
  return (
    <Accordion type="single" collapsible className="w-full">
      {FAQ_KEYS.map((key) => (
        <AccordionItem key={key} value={key}>
          <AccordionTrigger>{t(`${key}.q`)}</AccordionTrigger>
          <AccordionContent>{t(`${key}.a`)}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
