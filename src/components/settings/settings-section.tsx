import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** One settings card; `id` is the anchor the section nav links to. */
export function SettingsSection({
  id,
  title,
  description,
  danger = false,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <Card
      id={id}
      role="region"
      aria-labelledby={`${id}-title`}
      className={cn(
        "grid scroll-mt-32 gap-5 p-5 sm:p-6 lg:scroll-mt-24",
        danger && "border-red-400/35 bg-red-400/[0.03]",
      )}
    >
      <div className="grid gap-1">
        <h2
          id={`${id}-title`}
          className={cn("text-base font-bold", danger ? "text-red-300" : "text-white")}
        >
          {title}
        </h2>
        {description && <p className="text-sm text-lingrow-text">{description}</p>}
      </div>
      {children}
    </Card>
  );
}
