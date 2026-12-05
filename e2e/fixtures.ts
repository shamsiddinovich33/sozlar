import { test as base } from "@playwright/test";

/**
 * Every test runs with the English interface. The NEXT_LOCALE cookie wins over the language
 * saved in a user's profile, so the English texts in the tests always match.
 */
export const test = base.extend({
  context: async ({ context, baseURL }, provide) => {
    await context.addCookies([{ name: "NEXT_LOCALE", value: "en", url: baseURL! }]);
    await provide(context);
  },
});

export { expect } from "@playwright/test";
