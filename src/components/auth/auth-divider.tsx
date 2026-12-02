import { useTranslations } from "next-intl";

/** "OR" line between the Google button and the form. */
export function Divider() {
  const t = useTranslations("auth");
  return (
    <div
      className="flex items-center gap-3 text-[11px] font-semibold tracking-widest text-lingrow-subtle uppercase"
      role="separator"
    >
      <span className="h-px flex-1 bg-white/10" />
      {t("or")}
      <span className="h-px flex-1 bg-white/10" />
    </div>
  );
}
