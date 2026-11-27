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

export const metadata: Metadata = { title: "Kutubxonam" };

const TABS = [
  { id: "mine", label: "Mening to'plamlarim" },
  { id: "saved", label: "Saqlanganlar" },
] as const;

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

  // The results suspend on their own (keyed by the search), so the toolbar stays interactive.
  // A segment-level loading.tsx is deliberately not used here: combined with search-param
  // navigation it could leave the router stuck on the previous URL.
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Kutubxonam</h1>
      <nav aria-label="Kutubxona bo'limlari" className="flex gap-6 border-b border-border">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.id === "saved" ? "/library?tab=saved" : "/library"}
            aria-current={search.tab === t.id ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 pb-2.5 text-sm font-semibold transition-colors",
              search.tab === t.id
                ? "border-brand text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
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
  return (
    <>
      <p className="sr-only" role="status">
        {sets.length} ta to&apos;plam topildi
      </p>

      {sets.length === 0 ? (
        search.q ? (
          <EmptyState
            icon={SearchX}
            title="Hech narsa topilmadi"
            description={`"${search.q}" bo'yicha to'plam topilmadi. Boshqa so'z bilan qidirib ko'ring.`}
          />
        ) : search.tab === "saved" ? (
          <EmptyState
            icon={Bookmark}
            title="Saqlangan to'plamlar yo'q"
            description="Boshqalarning to'plamini ochib, «Saqlash» tugmasini bosing — u shu yerda turadi."
          />
        ) : (
          <EmptyState
            icon={BookOpenText}
            title="Kutubxonangiz bo'sh"
            description="Birinchi to'plamingizni yarating — so'zlarni birma-bir qo'shing yoki import qiling."
            action={
              <Button asChild variant="cta" size="lg">
                <Link href="/sets/new">To&apos;plam yaratish</Link>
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
              {group.label}
            </h2>
            <SetList sets={group.items} />
          </section>
        ))
      )}
    </>
  );
}
