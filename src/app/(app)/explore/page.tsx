import type { Metadata } from "next";
import { Suspense } from "react";
import { Compass, SearchX } from "lucide-react";

import { ExploreSetItem } from "@/components/explore/explore-set-item";
import { ExploreToolbar } from "@/components/explore/explore-toolbar";
import { EmptyState } from "@/components/sets/empty-state";
import { SetListSkeleton } from "@/components/sets/set-list-skeleton";
import { getExploreSets } from "@/lib/queries/explore";
import { requireUser } from "@/lib/session";
import { exploreSearchSchema, type ExploreSearch } from "@/lib/validators/explore";
import { getTranslations } from "next-intl/server";
import { ExploreLanguageFilter } from "@/components/explore/explore-language-filter";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("explore"))("meta") };
}

type ExplorePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const user = await requireUser();
  const search = exploreSearchSchema.parse(await searchParams);
  const t = await getTranslations("explore");

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>
      <ExploreToolbar
        q={search.q ?? ""}
        sort={search.sort}
        keep={{
          ...(search.term && { term: search.term }),
          ...(search.def && { def: search.def }),
        }}
      />
      <ExploreLanguageFilter term={search.term} def={search.def} />
      <Suspense
        key={`${search.q ?? ""}|${search.sort}|${search.term ?? ""}|${search.def ?? ""}`}
        fallback={<SetListSkeleton count={6} />}
      >
        <ExploreResults userId={user.id} search={search} />
      </Suspense>
    </div>
  );
}

async function ExploreResults({ userId, search }: { userId: string; search: ExploreSearch }) {
  const sets = await getExploreSets(userId, search);
  const t = await getTranslations("explore");
  const tc = await getTranslations("common");
  return (
    <>
      <p className="sr-only" role="status">
        {tc("found", { count: sets.length })}
      </p>
      {sets.length === 0 ? (
        search.q ? (
          <EmptyState
            icon={SearchX}
            title={tc("nothingFound")}
            description={t("notFound", { q: search.q })}
          />
        ) : (
          <EmptyState icon={Compass} title={t("emptyTitle")} description={t("emptyText")} />
        )
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {sets.map((set) => (
            <ExploreSetItem key={set.id} set={set} />
          ))}
        </ul>
      )}
    </>
  );
}
