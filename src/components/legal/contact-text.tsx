import { getTranslations } from "next-intl/server";

import { contactEmail } from "@/lib/legal";

/** "Write to us at …" with the configured address, or a pointer to the footer links. */
export async function ContactText() {
  const t = await getTranslations("legal");
  const email = contactEmail();
  if (!email) return <p>{t("contactLinks")}</p>;
  return (
    <p>
      {t.rich("contactEmail", {
        email,
        a: (chunks) => (
          <a
            href={`mailto:${email}`}
            className="font-semibold text-lingrow-primary-hover hover:underline"
          >
            {chunks}
          </a>
        ),
      })}
    </p>
  );
}
