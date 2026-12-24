# MYA — Find your next world.

A responsive book-discovery app with three coordinated visual themes. Phase 1 provides the foundation and homepage shell. Phase 2 adds real catalog search, discovery, and book details; accounts, AI, and collections remain deferred to their approved phases.

## Requirements

- Node.js 24 LTS
- pnpm 12+
- Docker-compatible runtime for local Supabase, or a hosted Supabase project

## Run locally

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000`. The homepage works without API keys. Add your Supabase URL and publishable key to `.env.local` when you want to use Supabase from the app. Keep Google Books and AI keys server-only; never commit `.env.local`.

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
pnpm start
```

## Supabase

Migrations are in `supabase/migrations/`. Both foundation migrations are applied to the connected hosted MYA project (`luamyeclmduiemttholf`). All 12 application tables have RLS, and the hosted pgTAP cross-user access checks passed with fixtures rolled back. Docker was unavailable in Arena, so a local Supabase reset was not run.

For local development:

```bash
pnpm db:start
pnpm db:reset
pnpm db:test
```

For a hosted project, link it with the Supabase CLI and push the repository migrations:

```bash
pnpm exec supabase login
pnpm exec supabase link --project-ref YOUR_PROJECT_REF
pnpm db:push
```

Do not put project secrets in this repository. The publishable Supabase key is browser-safe; secret/service-role keys are not.

## Phase 1 foundation

- The homepage includes the requested headline, example queries, genre navigation, and accessible search validation.
- The schema includes UUID keys, provenance, unique shelf entries, indexes, and RLS on every application table.
- Profiles are private by default; public catalog reads are allowed, while personal shelves, notes, ratings, preferences, requests, and feedback are owner-only.

## Phase 2 catalog

- `/discover` browses static genres; `/search` searches real providers; `/book/[id]` shows provider metadata and provenance.
- Google Books is primary. Its raw result order is preserved, and its results are displayed separately from Open Library results. Duplicate Open Library matches are suppressed without changing Google order.
- Catalog metadata calls run only on the server. Search input is validated, requests are rate-limited per hashed IP, and provider failures are labeled instead of returning invented books.
- No ebooks or PDFs are hosted. Covers link directly to provider URLs and fall back to a missing-cover state.
- No permanent provider metadata is stored. When `SUPABASE_SECRET_KEY` is set, a book detail visit stores only catalog IDs, source URLs, field origins, and timestamps in Supabase. Google titles, descriptions, covers, and raw payloads are not copied into the database.
- Google responses are fetched with `no-store`. Open Library search responses are cached in memory for 60 seconds, capped at 100 entries; combined responses are not cached.

### Provider setup and limits

- Set `GOOGLE_BOOKS_API_KEY` in `.env.local`. Google Books requires an API key for public-data requests. Enable the Books API and restrict the key to that API in Google Cloud. The app requests 10 results per page; Google documents a maximum of 40 per request. Check your project quota in Google Cloud; no numeric quota is assumed here.
- `OPEN_LIBRARY_CONTACT_EMAIL` is optional for anonymous use but recommended for identified requests. Set it to your contact email; MYA sends it in the `User-Agent`. The app limits Open Library to 1 request/second without a contact and 3/second with one. Register your use case at the [Open Library application form](https://docs.google.com/forms/d/e/1FAIpQLScwZBi0ZjU8_TtIBie3548BnsU1_0bFMM5wTamkBeYdbLiNzA/viewform). The API is for human, time-sensitive lookup; do not use it for bulk or high-traffic commercial backends.
- Google requires its powered-by graphic, prominent Google Books links, and separate third-party result sections. Its terms prohibit permanent copies and caching longer than permitted by cache headers. The Books-specific terms also prohibit charging users without a separate agreement or written permission. See [Google Books terms](https://developers.google.com/books/terms), [branding](https://developers.google.com/books/branding), and [Google API terms](https://developers.google.com/terms).
- Open Library asks for caching and direct cover URLs; covers are not crawled or hosted by MYA. Its licensing guidance says the Internet Archive asserts no new rights, but existing rights may apply. See [API guidance](https://openlibrary.org/developers/api), [licensing](https://openlibrary.org/developers/licensing), and [covers](https://openlibrary.org/dev/docs/api/covers).
- `SUPABASE_SECRET_KEY` is optional and server-only. It enables ID/provenance persistence; the legacy `SUPABASE_SERVICE_ROLE_KEY` is also accepted. Do not put either key in a `NEXT_PUBLIC_` variable or commit it.
- AI keys are not needed for Phase 2. Accounts, shelves, AI recommendations, and collections are still out of scope.

## Themes and design previews

- The header theme switcher is available across the site. Warm Editorial is the default for light devices; Midnight Ink is the default for dark devices; Modernist Café is an optional playful theme. Manual choices are saved in local storage, and “Use device setting” restores the device preference.
- `/themes` shows the shared switcher, AI discovery, a personal bookshelf, book detail and reader discussion, and a real-cover stress test. AI, shelves, and discussions are clearly labeled mockups only; they do not call AI, save books, or post comments.
- Semantic theme tokens live in `src/app/themes.css`; theme metadata and the startup script live in `src/config/themes.ts`. The same components and spacing are reused across all three modes. The comparison section scopes each theme independently.
- Theme mockups hotlink real covers directly from Open Library; the artwork is not copied or hosted by MYA. The live catalog retains its existing provider behavior and provenance.

## Structure

```text
src/app/                 App Router pages and health endpoint
src/components/          Layout, search, and reusable UI states
src/config/              Brand and ranking configuration
src/lib/                 Validation and Supabase clients
src/types/               Database types
supabase/migrations/     Versioned SQL
supabase/tests/          pgTAP RLS tests
tests/unit/              Vitest tests
tests/e2e/               Playwright browser tests
public/images/           Local decorative artwork
```
