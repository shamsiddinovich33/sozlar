"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

import { useEntrance } from "@/components/landing/mockup/use-entrance";
import { Badge, PrimaryLink } from "@/components/landing/ui";

/**
 * Left column of the statistics section. Its parts slide in one after another when the section
 * scrolls into view, and the badge star turns once.
 */
export function StatsIntro() {
  const t = useTranslations("landing");
  const ref = useRef<HTMLDivElement>(null);
  const { phase, reduceMotion } = useEntrance(ref);
  const hidden = phase === "hidden";

  const item = (index: number) => ({
    initial: false as const,
    animate: hidden ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 },
    transition:
      hidden || reduceMotion
        ? { duration: 0 }
        : { duration: 0.5, delay: 0.1 * index, ease: "easeOut" as const },
  });

  return (
    <div ref={ref} className="grid gap-5">
      <motion.div {...item(0)}>
        <Badge>
          <motion.span
            className="inline-grid"
            initial={false}
            animate={{ rotate: phase === "entered" && !reduceMotion ? 360 : 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: "easeInOut" }}
          >
            <Star className="size-3.5" aria-hidden />
          </motion.span>
          {t("statsBadge")}
        </Badge>
      </motion.div>
      <motion.h2
        {...item(1)}
        id="stats-title"
        className="text-3xl leading-[1.1] font-extrabold tracking-tight text-balance text-white sm:text-4xl"
      >
        {t("statsTitle")}
      </motion.h2>
      <motion.p {...item(2)} className="max-w-md text-lingrow-text">
        {t("statsText")}
      </motion.p>
      <motion.div {...item(3)}>
        <PrimaryLink href="/register">{t("getStarted")}</PrimaryLink>
      </motion.div>
    </div>
  );
}
