# Lingrow

A Quizlet-style vocabulary app: build word sets, study them with flashcards, and master them
with an adaptive **Learn** mode that shows the words you get wrong more often. The interface
is available in Uzbek, Russian and English; code and comments are in English.

**Features:** email/username + password and Google sign-in · set editor with autosave,
drag-to-reorder and bulk import (paste or CSV) · public / password-protected / private sets · save other people's sets and copy them into your library · "Kashf etish" search of public sets ·
flashcards with 3D flip, swipe and keyboard shortcuts · adaptive Learn mode (multiple choice and
typed answers, typo tolerance, check-ins, summary) · profile with stats, weekly chart, streak
heatmap and hardest words · signed-in devices with remote sign-out · password reset by email · study groups with invite links, shared sets and member progress ·
dark and light themes · interface in O'zbek, Русский and English.

## Tech stack

Next.js 15 (App Router, Server Components, Server Actions) · React 19 · TypeScript (strict) ·
Tailwind CSS v4 + shadcn/ui (Radix) · next-intl · Framer Motion · Prisma + PostgreSQL · Auth.js v5 ·
Zod + React Hook Form · TanStack Query · Zustand (Learn session only) · dnd-kit · recharts ·
sonner · next-themes · Vitest · pnpm.

## Getting started

Requirements: **Node.js 20+**, **pnpm 10.28+** (pnpm 11 and 12 work too) and a **PostgreSQL** database (local, Neon or Supabase).

```bash
# 1. Install dependencies (also generates the Prisma client)
pnpm install

# 2. Configure the environment
cp .env.example .env
#    then fill in DATABASE_URL, DIRECT_URL and AUTH_SECRET (see below)

# 3. Create the database tables
pnpm prisma migrate dev

# 4. Add demo data (optional)
pnpm db:seed

# 5. Start the dev server
pnpm dev
```

Open <http://localhost:3000>. After seeding you can sign in as
**demo@sozlik.uz / demo12345** (username `demo`) and study the public set
"Kundalik so'zlar" (30 English → Uzbek words). Running the seed again restores that set.

### Environment variables

| Variable                                                               | Required | Purpose                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                         | yes      | PostgreSQL connection used by the app (the pooled URL on Neon/Supabase)                                                                                                                                                                                                                              |
| `DIRECT_URL`                                                           | yes      | Direct, non-pooled connection used by migrations (same as `DATABASE_URL` locally)                                                                                                                                                                                                                    |
| `AUTH_SECRET`                                                          | yes      | Signs sessions and set-unlock cookies. Generate with `openssl rand -base64 32`                                                                                                                                                                                                                       |
| `AUTH_URL`                                                             | prod     | Public base URL, e.g. `https://lingrow.example.com`                                                                                                                                                                                                                                                  |
| `NEXT_PUBLIC_APP_URL`                                                  | prod     | Same URL, used for SEO / OpenGraph links                                                                                                                                                                                                                                                             |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`                                 | optional | Google sign-in. Redirect URI: `<AUTH_URL>/api/auth/callback/google`                                                                                                                                                                                                                                  |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`                   | optional | Rate limiting across server instances. Without them an in-memory limiter is used (fine for development and single-instance deployments)                                                                                                                                                              |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | optional | Avatar uploads (signed, direct from the browser). Without them the upload button is hidden                                                                                                                                                                                                           |
| `RESEND_API_KEY`, `EMAIL_FROM`                                         | optional | Password reset and email confirmation via [Resend](https://resend.com). Without a key both are off in production; in development the links are printed to the server log. `EMAIL_FROM` defaults to `Lingrow <onboarding@resend.dev>` (Resend's test sender, which only delivers to your own address) |
| `NEXT_PUBLIC_SENTRY_DSN`                                               | optional | Error monitoring with Sentry (server, browser and error boundaries). Off when empty; it is inlined at build time, so redeploy after setting it                                                                                                                                                       |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`                    | optional | Upload source maps to Sentry during the build for readable stack traces                                                                                                                                                                                                                              |
| `CONTACT_EMAIL`                                                        | optional | Contact address shown on `/privacy` and `/terms`                                                                                                                                                                                                                                                     |
| `ADMIN_EMAILS`                                                         | optional | Comma-separated admin emails for `/admin` (the account must exist and its email be confirmed)                                                                                                                                                                                                        |
| `ADMIN_HOST`                                                           | optional | Admin subdomain, e.g. `admin.lingrow.uz`: the panel is served only there and `/admin` on the main site is a 404                                                                                                                                                                                      |
| `ADMIN_ALLOWED_IPS`                                                    | optional | Comma-separated IPs allowed to open the admin subdomain (empty = any)                                                                                                                                                                                                                                |

## Scripts

| Command                     | What it does                                                                                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                  | Development server                                                                                                                           |
| `pnpm build` / `pnpm start` | Production build / server                                                                                                                    |
| `pnpm vercel-build`         | Applies pending migrations, then builds (Vercel runs it automatically)                                                                       |
| `pnpm lint`                 | ESLint                                                                                                                                       |
| `pnpm typecheck`            | `tsc --noEmit`                                                                                                                               |
| `pnpm test`                 | Vitest unit tests (`pnpm test:watch` to watch)                                                                                               |
| `pnpm test:e2e`             | Playwright end-to-end tests against `pnpm build` and the seeded database (`pnpm db:seed`); first run `pnpm exec playwright install chromium` |
| `pnpm format`               | Prettier (with Tailwind class sorting)                                                                                                       |
| `pnpm db:migrate`           | `prisma migrate dev`                                                                                                                         |
| `pnpm db:seed`              | Demo user and set                                                                                                                            |
| `pnpm db:studio`            | Prisma Studio                                                                                                                                |

## Project structure

```
prisma/
  schema.prisma          users, sets, cards, card progress, study sessions, favorites, groups, devices
  seed.ts                demo user + "Kundalik so'zlar"
src/
  app/(marketing)/       landing page
  app/(auth)/            login, register (+ server actions)
  app/(app)/             dashboard, library, explore, groups, profile, sets/{new,[id],[id]/edit,flashcards,learn}
  components/            ui (shadcn), flashcard, learn, set-editor, import-dialog, charts, …
  lib/learning/          adaptive learning algorithm (framework-independent, fully tested)
  lib/validators/        Zod schemas (error messages are message keys)
  messages/              interface texts: uz.json, ru.json, en.json
  i18n/                  language detection, switcher action, message helpers
  lib/queries/           server-only data access with authorization checks
  lib/import-parser.ts   paste / CSV import parser
  stores/learn-store.ts  Zustand store for a Learn session
  middleware.ts          route protection
```

## How Learn mode works

Each user has a progress record per card: a Leitner-style **box** (0–4), a selection **weight**,
a correct-answer **streak** and counters.

- **Correct:** streak +1, weight × 0.6 (min 0.2); from the 2nd correct answer in a row the card
  moves up a box.
- **Wrong** (or "Bilmayman?"): streak resets, the card moves down a box, weight × 2 + 0.5 (max 8).
- **Mastery:** box 0–2 → new / learning, box 3 → familiar, box 4 with a streak of 3+ → mastered.
- **Picking the next card:** score = weight × recency × due-ness (× 1.5 for words with > 40%
  errors), then weighted random choice. The last three cards are never repeated, a wrong card
  returns 3–5 questions later, new words arrive in batches of 7, and mastered words come back
  only occasionally for review.
- New and learning words are asked as multiple choice; familiar words must be typed (one typo
  allowed in words of 5+ letters).

Every answer is saved through a Server Action that applies the same rules on the server, so a
session can be resumed at any time.

## Production checklist

The server logs `[config] Production configuration needs attention` at start when something on
this list is missing (`src/lib/config-check.ts`).

1. **Required:** `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` (32+ characters), `NEXT_PUBLIC_APP_URL`
   and `AUTH_URL` set to the public URL. Vercel runs `prisma migrate deploy` before each build.
2. **Rate limiting:** set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (free Upstash
   Redis). Without them each serverless instance counts on its own, so login and sign-up
   limits are easy to get around.
3. **Email:** `RESEND_API_KEY` and `EMAIL_FROM` with a domain verified in Resend; otherwise there is
   no password reset and no email confirmation.
4. **Monitoring:** `NEXT_PUBLIC_SENTRY_DSN`. Point an uptime monitor (e.g. UptimeRobot, Better Stack)
   at `GET /api/health`, which answers `{"status":"ok"}` when the app and database work.
5. **Backups:** turn on your database provider's backups / point-in-time restore (Neon: "History
   retention"; Supabase: "Backups"; Vercel Postgres is Neon). Test a restore once.
6. **Admins:** set `ADMIN_EMAILS` to your own address, sign in and confirm the email; keep the
   list short.
7. **Legal:** set `CONTACT_EMAIL`, and have the texts of `/privacy` and `/terms`
   (`src/messages/*.json`, `legal`) checked for your country before a public launch.

## Notes

- "Kashf etish" lists public sets whose owners ticked "Kashf etish bo'limida ko'rsatish" (on by
  default when a set becomes public, off for sets that were public before the feature) and that
  have at least 4 cards. It searches titles, descriptions and cards, sorted by saves and copies
  or by date. Password-protected and private sets are never listed.
- Brand: Lingrow. The mark is an inline SVG (`src/components/brand/lingrow-mark.tsx`, also
  `public/logo.svg` and `public/logo-dark.svg`); its navy stairs turn white on dark backgrounds.
  The landing page (`src/components/landing/*`) uses its own palette, the `--color-lingrow-*`
  tokens in `src/app/globals.css`. Orange buttons use navy text and the CTA banner a darker
  orange, because white on #FF6A13 has only 2.9:1 contrast.
- Languages: interface texts live in `src/messages/{uz,ru,en}.json` (next-intl, ICU plurals for
  Russian). The language comes from the `NEXT_LOCALE` cookie, then the profile setting, then the
  browser's Accept-Language, then Uzbek. The header and the profile have a language switcher;
  the choice is saved in the cookie and the profile. Validation and action errors travel as
  message keys and are translated where they are shown. A test checks that all three files have
  the same keys and placeholders and that every message formats.
- Saving and copying: anyone who can open someone else's set can save it ("Saqlanganlar" in the
  library, always showing the current content). Public sets can be copied by anyone; password-
  protected or group-shared sets only when the owner ticks "Nusxa olishga ruxsat berish". A copy
  is a private, independent set that links back to its source; copies are rate limited.
- Study groups: up to 15 members join through a secret invite link (the owner can renew it).
  Sets added to a group can be opened by its members even when private or password-protected;
  each member can add their own sets, the owner can remove any set or member.
- Signed-in devices: every sign-in creates a `DeviceSession` row whose id is stored in the JWT.
  The profile lists them (browser, OS, Vercel geo location, last activity) and can sign out one
  or all other devices; changing the password signs out all other devices. A token re-checks its
  row at most once a minute, so a removed device is signed out within about a minute. Rows older
  than 30 days (the session lifetime) are cleaned up on the next sign-in.
- Password reset: a one-time link (32 random bytes, only its SHA-256 hash is stored) valid for
  one hour; requesting a new one invalidates the old one. The form answers the same way for
  unknown emails, requests are rate limited per IP and per address, and a successful reset signs
  the account out on every device.
- Reports: anyone who can open someone else's set can report it (reason + optional details; one
  report per user and set, rate limited). Each new report emails `CONTACT_EMAIL` (when email is
  configured) and raises `Set.reportCount`; at 3 the set leaves "Kashf etish" until reviewed.
  Admins handle them in the admin panel.
- Admin panel (`/admin`): an admin is an account whose email is in `ADMIN_EMAILS` **and is
  confirmed** (so nobody can claim an admin address by signing up with it first) and that is not
  suspended. This is checked against the database on every admin page and action, never taken
  from the session token; everyone else gets a plain 404 and no link. Admins see an overview,
  handle reports (dismiss, hide from Explore, make private, delete), search users and suspend or
  restore them (not other admins or themselves), and read the action log; every action is
  written to `AdminAuditLog` in the same transaction. A suspended account cannot sign in (also
  not with Google), its devices are signed out, the app sends it to the sign-in page on the next
  request and every server action refuses it.
- Admin subdomain (optional): with `ADMIN_HOST` set (add the domain in Vercel and point its DNS
  there), the panel lives only at `https://admin.<domain>/` with short paths (`/reports`,
  `/users`, `/audit`) and its own frame; `/admin` on the main site returns 404. The session
  cookie is per host, so the subdomain has its own sign-in (email + password only; an admin who
  uses Google sets a password in Settings first). Panel responses send `X-Robots-Tag: noindex`,
  `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` and `Cache-Control: no-store`;
  `ADMIN_ALLOWED_IPS` can limit it to fixed addresses. Without `ADMIN_HOST` the panel stays at
  `/admin`. Locally: `ADMIN_HOST=admin.localhost:3000` (browsers resolve `*.localhost`).
- All write operations are Server Actions that validate input with Zod and check ownership or
  access on the server. Password-protected sets are unlocked with a signed, user-bound cookie.
- Every set has a term language and a definition language (12 languages, `src/lib/set-languages.ts`);
  new sets default to English → the interface language. Text-to-speech uses the browser's free
  Web Speech API in the set's languages: English is always offered, other languages only when the
  device has a voice for them (most browsers have no Uzbek voice, so no button is shown there).
  "Kashf etish" can filter by term and definition language.
- Email confirmation: new accounts and changed emails get a one-time link (24 h, hash stored,
  only the newest works). Until confirmed, the app shows a banner with "Send again" (rate limited)
  and the settings show the status. Sign-in is not blocked; Google accounts count as confirmed.
- `pnpm-workspace.yaml` sets `minimumReleaseAge: 1440`: pnpm only installs package versions that
  have been public for at least a day (the default supply-chain policy of newer pnpm releases).
  If an install reports `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` after a dependency update, wait a
  day or re-resolve with `pnpm install` on pnpm 10.16+.
