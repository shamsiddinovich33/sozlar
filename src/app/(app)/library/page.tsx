import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BookOpenText, Bookmark, SearchX } from "lucide-react";

import { LibraryToolbar } from "@/components/library/library-toolbar";
import { EmptyState } from "@/components/sets/empty-state";
import { SetListItem } from "@/components/sets/set-list-item";
import { SetListSkeleton } from "@/components/sets/set-list-skeleton";
import { Button } from "@/components/ui/button";
import { groupByRecency } from "@/lib/dates";
import { getLibrarySets } from "@/lib/queries/sets";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { librarySearchSchema } from "@/lib/validators/library";
import type { LibrarySearch } from "@/lib/validators/library";
import type { SetSummary } from "@/types/sets";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("library"))("meta") };
}

const TABS = ["mine", "saved"] as const;

type LibraryPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function SetList({ sets }: { sets: SetSummary[] }) {
  return (
    <ul className="grid gap-3">
      {sets.map((set) => (
        <SetListItem key={set.id} set={set} />
      ))}
    </ul>
  );
}

export default async function LibraryPage({ searchParams }: LibraryPageProps) {
  const user = await requireUser();
  const search = librarySearchSchema.parse(await searchParams);
  const t = await getTranslations("library");

  // The results suspend on their own (keyed by the search), so the toolbar stays interactive.
  // A segment-level loading.tsx is deliberately not used here: combined with search-param
  // navigation it could leave the router stuck on the previous URL.
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>
      <nav aria-label={t("tabs")} className="flex gap-6 border-b border-border">
        {TABS.map((tab) => (
          <Link
            key={tab}
            href={tab === "saved" ? "/library?tab=saved" : "/library"}
            aria-current={search.tab === tab ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 pb-2.5 text-sm font-semibold transition-colors",
              search.tab === tab
                ? "border-brand text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t(tab)}
          </Link>
        ))}
      </nav>
      <LibraryToolbar q={search.q ?? ""} sort={search.sort} tab={search.tab} />
      <Suspense
        key={`${search.tab}|${search.q ?? ""}|${search.sort}`}
        fallback={<SetListSkeleton count={6} />}
      >
        <LibraryResults userId={user.id} search={search} />
      </Suspense>
    </div>
  );
}

async function LibraryResults({ userId, search }: { userId: string; search: LibrarySearch }) {
  const sets = await getLibrarySets(userId, search);
  const t = await getTranslations("library");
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
        ) : search.tab === "saved" ? (
          <EmptyState
            icon={Bookmark}
            title={t("savedEmptyTitle")}
            description={t("savedEmptyText")}
          />
        ) : (
          <EmptyState
            icon={BookOpenText}
            title={t("emptyTitle")}
            description={t("emptyText")}
            action={
              <Button asChild variant="cta" size="lg">
                <Link href="/sets/new">{t("create")}</Link>
              </Button>
            }
          />
        )
      ) : search.sort === "az" ? (
        <SetList sets={sets} />
      ) : (
        groupByRecency(sets, (s) => s.activityAt, new Date()).map((group) => (
          <section
            key={group.bucket}
            aria-labelledby={`group-${group.bucket}`}
            className="grid gap-3"
          >
            <h2
              id={`group-${group.bucket}`}
              className="text-sm font-bold tracking-wider text-muted-foreground uppercase"
            >
              {t(group.bucket)}
            </h2>
            <SetList sets={group.items} />
          </section>
        ))
      )}
    </>
  );
}
