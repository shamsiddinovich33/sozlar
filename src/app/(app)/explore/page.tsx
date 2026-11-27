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

export const metadata: Metadata = { title: "Kashf etish" };

type ExplorePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const user = await requireUser();
  const search = exploreSearchSchema.parse(await searchParams);

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-bold sm:text-3xl">Kashf etish</h1>
        <p className="text-muted-foreground">
          Boshqalar ulashgan ochiq to&apos;plamlar. Ularni o&apos;rganing, saqlang yoki
          o&apos;zingizga nusxalang.
        </p>
      </div>
      <ExploreToolbar q={search.q ?? ""} sort={search.sort} />
      <Suspense key={`${search.q ?? ""}|${search.sort}`} fallback={<SetListSkeleton count={6} />}>
        <ExploreResults userId={user.id} search={search} />
      </Suspense>
    </div>
  );
}

async function ExploreResults({ userId, search }: { userId: string; search: ExploreSearch }) {
  const sets = await getExploreSets(userId, search);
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
            description={`"${search.q}" bo'yicha ochiq to'plam topilmadi. Boshqa so'z bilan qidirib ko'ring.`}
          />
        ) : (
          <EmptyState
            icon={Compass}
            title="Hozircha ochiq to'plamlar yo'q"
            description="To'plamingizni «Hamma» qilib, «Kashf etish bo'limida ko'rsatish» belgisini yoqsangiz, u shu yerda chiqadi."
          />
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
