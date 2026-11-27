import type { Metadata } from "next";

import { NotFoundContent } from "@/components/feedback/not-found-content";
import { auth } from "@/lib/auth";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("feedback"))("notFoundMeta") };
}

export default async function NotFound() {
  const session = await auth();
  return (
    <main className="px-4">
      <NotFoundContent signedIn={!!session?.user} />
    </main>
  );
}
