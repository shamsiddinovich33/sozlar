/** Custom `code` values thrown from the Credentials `authorize` callback. */
export const RATE_LIMITED_CODE = "rate_limited";
export const SUSPENDED_CODE = "suspended";

/** Message keys (see src/messages). */
export const AUTH_MESSAGES = {
  invalidCredentials: "errors.invalidCredentials",
  rateLimited: "errors.rateLimited",
  generic: "errors.generic",
  emailTaken: "errors.emailTaken",
  usernameTaken: "errors.usernameTaken",
  invalidInput: "errors.invalidInput",
  suspended: "errors.accountSuspended",
} as const;

/** Maps an Auth.js `?error=` query value to a message key. */
export function getAuthErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  switch (code) {
    case "CredentialsSignin":
      return AUTH_MESSAGES.invalidCredentials;
    case "OAuthAccountNotLinked":
      return "errors.oauthNotLinked";
    case "AccessDenied":
      return "errors.accessDenied";
    case "Configuration":
      return "errors.googleNotConfigured";
    default:
      return AUTH_MESSAGES.generic;
  }
}
