import type { Metadata } from "next";
import Link from "next/link";

import { FlashcardsPlayer } from "@/components/flashcard/flashcards-player";
import { UnlockForm } from "@/components/sets/unlock-form";
import { Button } from "@/components/ui/button";
import { LIMITS } from "@/lib/limits";
import { loadSetPage } from "@/lib/queries/viewer-page";
import { getTranslations } from "next-intl/server";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const result = await loadSetPage(params);
  const t = await getTranslations("set");
  return {
    title:
      result.status === "ok"
        ? t("metaFlashcards", { title: result.set.title })
        : t("protectedMeta"),
  };
}

export default async function FlashcardsPage({ params }: PageProps) {
  const result = await loadSetPage(params);
  if (result.status === "needs_password") {
    return <UnlockForm setId={result.set.id} title={result.set.title} />;
  }
  const { set } = result;

  if (set.cards.length < LIMITS.minCardsToStudy) {
    const t = await getTranslations("set");
    return (
      <div className="mx-auto grid max-w-md justify-items-center gap-4 rounded-2xl bg-card p-8 text-center">
        <h1 className="text-xl font-bold">{t("notEnoughCards")}</h1>
        <p className="text-muted-foreground">
          {t("notEnoughCardsText", { min: LIMITS.minCardsToStudy })}
        </p>
        <Button asChild>
          <Link href={`/sets/${set.id}`}>{t("backToSet")}</Link>
        </Button>
      </div>
    );
  }

  const t = await getTranslations("set");
  return (
    <>
      <h1 className="sr-only">{t("metaFlashcards", { title: set.title })}</h1>
      <FlashcardsPlayer
        setId={set.id}
        title={set.title}
        cards={set.cards.map(({ id, term, definition, starred }) => ({
          id,
          term,
          definition,
          starred,
        }))}
        langs={set.langs}
      />
    </>
  );
}
