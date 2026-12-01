const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/** Texts of the email in the recipient's language (from the "email" messages). */
export type PasswordResetCopy = {
  lang: string;
  subject: string;
  greeting: string;
  introText: string;
  introHtml: string;
  button: string;
  validity: string;
  ignore: string;
};

/** The password reset email (subject, HTML and plain text). */
export function passwordResetEmail({ link, copy }: { link: string; copy: PasswordResetCopy }) {
  const text = [copy.greeting, "", copy.introText, link, "", copy.validity, copy.ignore].join("\n");
  const safeLink = escapeHtml(link);
  const html = `<!doctype html>
<html lang="${escapeHtml(copy.lang)}"><body style="margin:0;background:#f4f5fb;font-family:Arial,Helvetica,sans-serif;color:#1a1d3a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;padding:32px">
<tr><td style="font-size:20px;font-weight:bold;padding-bottom:16px">Lingrow</td></tr>
<tr><td style="font-size:16px;padding-bottom:8px">${escapeHtml(copy.greeting)}</td></tr>
<tr><td style="font-size:15px;line-height:1.5;padding-bottom:24px">${escapeHtml(copy.introHtml)}</td></tr>
<tr><td style="padding-bottom:24px"><a href="${safeLink}" style="display:inline-block;background:#cc4409;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px">${escapeHtml(copy.button)}</a></td></tr>
<tr><td style="font-size:13px;line-height:1.5;color:#586380">${escapeHtml(copy.validity)} ${escapeHtml(copy.ignore)}</td></tr>
<tr><td style="font-size:12px;color:#586380;padding-top:16px;word-break:break-all">${safeLink}</td></tr>
</table></td></tr></table></body></html>`;
  return { subject: copy.subject, text, html };
}
