import { describe, expect, it } from "vitest";

import { passwordResetEmail, type PasswordResetCopy } from "./password-reset";

const copy: PasswordResetCopy = {
  lang: "en",
  subject: "Lingrow: reset your password",
  greeting: "Hi, <b>x</b>!",
  introText: "Open the link:",
  introHtml: "Press the button.",
  button: "Set a new password",
  validity: "The link works for one hour.",
  ignore: "Ignore this email if you did not ask for it.",
};

describe("passwordResetEmail", () => {
  it("includes the link in both versions", () => {
    const email = passwordResetEmail({ link: "https://x.uz/reset-password/abc", copy });
    expect(email.subject).toBe(copy.subject);
    expect(email.text).toContain("https://x.uz/reset-password/abc");
    expect(email.html).toContain('href="https://x.uz/reset-password/abc"');
    expect(email.html).toContain('lang="en"');
  });

  it("escapes texts in HTML", () => {
    const email = passwordResetEmail({ link: "https://x.uz/r", copy });
    expect(email.html).not.toContain("<b>x</b>");
    expect(email.html).toContain("&#60;b&#62;x&#60;/b&#62;");
  });
});
