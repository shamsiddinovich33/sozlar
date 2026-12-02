import Link from "next/link";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";

import { Card } from "@/components/dashboard/card";

/** No sets yet: glowing orange core, a hint and the "New set" button. */
export function EmptyState() {
  const t = useTranslations("dashboard");
  const tn = useTranslations("nav");
  return (
    <Card className="grid justify-items-center gap-4 px-6 py-14 text-center">
      <span aria-hidden className="relative grid size-28 place-items-center">
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-lingrow-primary)_22%,transparent),transparent_70%)]" />
        <span className="size-14 rounded-full bg-[radial-gradient(circle_at_50%_45%,var(--color-lingrow-primary-hover)_0%,var(--color-lingrow-primary)_40%,transparent_72%)] blur-[1px] motion-safe:animate-[lingrow-breathe_4s_ease-in-out_infinite]" />
      </span>
      <h2 className="text-xl font-bold text-white">{t("emptyAction")}</h2>
      <p className="max-w-sm text-sm text-lingrow-text">{t("emptyText")}</p>
      <Link
        href="/sets/new"
        className="inline-flex h-11 items-center gap-1.5 rounded-[10px] bg-lingrow-primary px-5 text-sm font-bold text-lingrow-on-primary transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none active:translate-y-0 active:scale-[0.98] motion-reduce:hover:translate-y-0"
      >
        <Plus className="size-4" aria-hidden />
        {tn("newSet")}
      </Link>
    </Card>
  );
}
