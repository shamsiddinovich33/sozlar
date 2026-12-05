"use client";

import { reportError } from "@/lib/report-error";
import { useEffect } from "react";

/** No translations are loaded here (the root layout failed), so the text is inline. */
const TEXT = {
  uz: {
    title: "Nimadir xato ketdi",
    text: "Iltimos, sahifani qayta yuklang.",
    retry: "Qayta urinish",
  },
  ru: {
    title: "Что-то пошло не так",
    text: "Пожалуйста, перезагрузите страницу.",
    retry: "Повторить",
  },
  en: { title: "Something went wrong", text: "Please reload the page.", retry: "Try again" },
} as const;

function browserLanguage(): keyof typeof TEXT {
  if (typeof document === "undefined") return "uz";
  const fromCookie = document.cookie.match(/(?:^|; )NEXT_LOCALE=(uz|ru|en)/)?.[1];
  const lang = (fromCookie ?? navigator.language.slice(0, 2)) as string;
  return lang === "ru" || lang === "en" ? lang : "uz";
}

/** Last-resort boundary when the root layout itself fails; must render its own <html>. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);
  const lang = browserLanguage();
  const text = TEXT[lang];

  return (
    <html lang={lang}>
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "#0A1230",
          color: "#F6F7FB",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: 16,
        }}
      >
        <div role="alert">
          <h1 style={{ fontSize: 24 }}>{text.title}</h1>
          <p style={{ color: "#A9B4D0" }}>{text.text}</p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 16,
              padding: "10px 20px",
              borderRadius: 8,
              border: 0,
              background: "#FF6A13",
              color: "#0A1230",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {text.retry}
          </button>
        </div>
      </body>
    </html>
  );
}
