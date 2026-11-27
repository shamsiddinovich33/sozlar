import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { SetEditor } from "@/components/set-editor/set-editor";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { setIdSchema } from "@/lib/validators/set";
import { getTranslations } from "next-intl/server";
import {
  DEFAULT_DEFINITION_LANGUAGE,
  DEFAULT_TERM_LANGUAGE,
  toSetLanguage,
} from "@/lib/set-languages";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("editor"))("metaEditShort") };
}

export default async function EditSetPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const parsedId = setIdSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  // Only the owner can edit. Others who can view the set are sent to the set page; sets they
  // can't see were already answered with a 404 by the [id] layout.
  const set = await db.set.findFirst({
    where: { id: parsedId.data, ownerId: user.id },
    select: {
      id: true,
      title: true,
      description: true,
      visibility: true,
      passwordHash: true,
      allowCopy: true,
      discoverable: true,
      termLang: true,
      definitionLang: true,
      cards: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: { id: true, term: true, definition: true, position: true },
      },
    },
  });
  if (!set) redirect(`/sets/${parsedId.data}`);

  return (
    <SetEditor
      key={set.id}
      initial={{
        setId: set.id,
        title: set.title,
        description: set.description ?? "",
        visibility: set.visibility,
        hasPassword: set.passwordHash !== null,
        allowCopy: set.allowCopy,
        discoverable: set.discoverable,
        termLang: toSetLanguage(set.termLang, DEFAULT_TERM_LANGUAGE),
        definitionLang: toSetLanguage(set.definitionLang, DEFAULT_DEFINITION_LANGUAGE),
        cards: set.cards,
      }}
    />
  );
}
