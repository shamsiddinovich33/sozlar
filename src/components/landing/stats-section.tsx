import { StatsMockup } from "@/components/landing/mockup/stats-mockup";
import { Reveal } from "@/components/landing/reveal";
import { StatsIntro } from "@/components/landing/stats-intro";

export function StatsSection() {
  return (
    <section aria-labelledby="stats-title" className="px-4 pb-24 sm:px-6 md:pb-28">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 rounded-3xl border border-lingrow-border bg-lingrow-bg-alt p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-12">
        <StatsIntro />
        <Reveal delay={0.12} className="min-w-0">
          <StatsMockup />
        </Reveal>
      </div>
    </section>
  );
}
