import { describe, expect, it } from "vitest";

import { isLocale, matchAcceptLanguage, resolveLocale } from "./config";

describe("locale resolution", () => {
  it("recognises supported locales", () => {
    expect(isLocale("ru")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("picks the best supported Accept-Language", () => {
    expect(matchAcceptLanguage("ru-RU,ru;q=0.9,en-US;q=0.8")).toBe("ru");
    expect(matchAcceptLanguage("de-DE,de;q=0.9,en;q=0.5")).toBe("en");
    expect(matchAcceptLanguage("en;q=0.2,uz;q=0.8")).toBe("uz");
    expect(matchAcceptLanguage("de,fr")).toBeNull();
    expect(matchAcceptLanguage("")).toBeNull();
  });

  it("prefers the cookie, then the profile, then the browser", () => {
    expect(resolveLocale({ cookie: "en", profile: "ru", acceptLanguage: "uz" })).toBe("en");
    expect(resolveLocale({ cookie: "xx", profile: "ru", acceptLanguage: "en" })).toBe("ru");
    expect(resolveLocale({ acceptLanguage: "en-GB" })).toBe("en");
    expect(resolveLocale({})).toBe("uz");
  });
});
