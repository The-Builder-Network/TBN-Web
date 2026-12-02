# TBN-Web

The customer and tradesperson website for **The Builder Network**: homeowners post jobs for free, verified tradespeople express interest, the customer shortlists, messages, hires and reviews. React 18 + Vite + Tailwind + shadcn/Radix + React Query. Talks to [TBN-Server](https://github.com/The-Builder-Network/TBN-Server) (`/api/v1` + Socket.IO). The staff dashboard is a separate app: [TBN-Admin-Web](https://github.com/The-Builder-Network/TBN-Admin-Web).

## Run it

```bash
pnpm install
cp .env.example .env      # set VITE_API_URL (default http://localhost:3000/api/v1)
pnpm dev                  # http://localhost:8080
pnpm build                # production build into dist/
pnpm exec tsc --noEmit -p tsconfig.app.json
pnpm exec eslint .
```

Environment variables (all `VITE_*`, see `.env.example`): `VITE_API_URL`, `VITE_GOOGLE_PLAY_URL` / `VITE_APP_STORE_URL` (store badges; Gmail listings until the app is live), `VITE_TAXONOMY_IMAGE_BASE` (CloudFront base URL for trade/service images; unset = icons).

## Trades and services (taxonomy v2)

- **112 services, 672 trades.** Every trade belongs to exactly one service (for example *Domestic Plumber* → *Plumber*). The **trade is the primary input** across the product: homeowners pick a trade when posting a job, tradespeople pick trades on sign-up and in their profile, and the service is always derived from the trade.
- **Single source of truth:** `TBN-Server/prisma/data/taxonomy.json`. Never edit `src/data/taxonomy/taxonomy.json` or `taxonomy-legacy.json` by hand: run `pnpm taxonomy:sync` in TBN-Server (copies them here) and `pnpm taxonomy:check` to verify they match. `taxonomy-legacy.json` maps the old v1 slugs to v2 for redirects.
- Access in code through `src/lib/taxonomy.ts` (lookups, grouped trade search, icons, images, content). Shared UI is in `src/components/taxonomy/` (`TradeCombobox` type-ahead grouped by service, `TradeServiceLabel`, `TradeCard`, `ServiceCard`).
- **Page content:** `src/data/taxonomy/content/<service-slug>.json` holds the copy for a service page and all its trades (schema and rules in `src/data/taxonomy/CONTENT.md`). No prices or statistics in content. `pnpm validate:content` checks structure, word counts and banned figures. Missing content falls back to generated text.
- **Images:** services and trades currently show a lucide icon on a branded panel (`src/lib/taxonomy-icons.ts`). Images load only for slugs listed in `src/data/taxonomy/image-manifest.json` when `VITE_TAXONOMY_IMAGE_BASE` is set (`<base>/taxonomy/<services|trades>/<slug>.webp`, a trade falls back to its service's image). File names for every slug are in `docs/plans/image-slugs.md`. Upload with `node scripts/upload-taxonomy-images.mjs <services|trades> <folder>` in TBN-Server (validates slugs, uploads `<slug>.webp` to S3 using the `.env` AWS keys, updates the manifest). **Set `VITE_TAXONOMY_IMAGE_BASE` in the build environment** (the CloudFront URL) or production shows icons. All 112 service and 672 trade images are uploaded.
- **Post-a-job funnel:** one question tree per service in `src/data/post-job/<service-slug>.json`, with a `tradeEntry` map giving each trade its own first question; every path ends with who the work is for, urgency, an optional budget, then headline, description, photos and postcode. `pnpm validate:funnels` checks all trees (112 trees, every trade has an entry, every path is complete).
- **URLs:** `/services`, `/services/:serviceSlug`, `/trades`, `/:serviceSlug/:tradeSlug`, `/post-job?trade=<slug>&postcode=…`, `/search?service=&trade=`. Old v1 URLs redirect to the new pages. `pnpm sitemap` regenerates `public/sitemap.xml` (800 URLs).

## Deploy

Production serves `dist/` through nginx from `~/TBN-Web/dist` on the EC2 host, with `/api/` proxied to the API. `VITE_*` values are baked in at build time: build locally with `VITE_API_URL=/api/v1` and `VITE_TAXONOMY_IMAGE_BASE=<CloudFront URL>` and copy `dist/` to the server. Do not build on the EC2 (it runs out of memory). Full runbook: the "Production" section of the TBN-Server README.

## Scripts

| Script | What it does |
|---|---|
| `pnpm validate:funnels` | Validates every question tree against the taxonomy |
| `pnpm validate:content` | Validates every page-content file against the taxonomy |
| `pnpm sitemap` | Regenerates `public/sitemap.xml` from the taxonomy |

## Where things live

- `src/pages/**` routes (public, `protected/homeowner`, `protected/tradesperson`), `src/components/**`, `src/api/**` (one module per backend area; `client.ts` handles tokens, refresh and errors), `src/hooks/**` (React Query hooks, socket hooks), `src/lib/**`.
- Auth tokens are kept in `localStorage` (`tbn_access_token`, `tbn_refresh_token`); realtime chat and notifications use `src/lib/socket.ts`.
- Docs: `docs/plans/trades-and-services-v2.md` (the v2 plan and decisions), `docs/plans/image-slugs.md` (image file names).

## Conventions

Conventional commits, small focused commits, no co-author trailers. Type-check and lint (`eslint`, without `--fix` in CI-style runs) before committing.

### UI conventions

- **Page width:** every page body uses Tailwind's `container` with `py-10` (no ad-hoc `max-w-*` + `mx-auto` wrappers). Detail pages use a two-column grid (`grid-cols-1 gap-x-12 lg:grid-cols-8`, main `lg:col-span-5`, side `lg:col-span-3`) like My jobs and the job and lead detail pages. Intentionally narrow content (forms, auth, long legal text) constrains its own inner block. Page titles are `text-3xl font-bold`.
- **One `<main>`:** `PageLayout` renders the single `<main>`; pages use `<div>`/`<section>`.
- **Lists of services and trades** use `CompactCard` (via `ServiceCard`/`TradeCard`): a square image or icon panel on the left, text on the right, `sm:grid-cols-2 lg:grid-cols-3`. It works for placeholder icons and for real square photos.
- **Red accent:** `highlight` (`#ef3e50`) is for subtle emphasis only (tags, counts, best-answer markers, hover titles). For small text use `text-highlight-text` (`#d92d41`, 4.8:1 on white). New Tailwind colours need a dev-server restart to be picked up.
- **Photos in the post-a-job funnel** go through `AttachmentPicker`, whose limits mirror the API (max 10 files, 15 MB each, JPEG/PNG/WebP/PDF).

## Behaviours worth knowing

- **Anonymous questions:** the Ask-a-question modal's "Hide my name" box sends `hideAuthorName`. The API then returns `authorName: "Anonymous"` with no avatar or id to everyone except the asker (`isMine`, shown a "Posted anonymously" hint) and admins. Use `question.isMine`, never compare `authorId`, and never derive initials from `authorName` for questions.
- **Tradesperson username:** chosen in the sign-up modal (`TradeSignupModal` → `UsernameField`), pre-filled from the name, live-checked against `GET /auth/username-available` (400ms debounce) and required before "Create account" enables. It becomes `/tradesperson/<username>` and is permanent (no edit UI). Format rules live in `src/helpers/usernameHelper.ts` and mirror the server; reserved words and uniqueness are server-side only.
- **UK phone numbers:** profile contact tabs (tradesperson and homeowner) use one free-form field (`UKPhoneInput`) that accepts `07911 123456`, 01/02/03 landlines and `+44` forms, and sends E.164 (`+447911123456`). Rules in `src/helpers/ukPhoneHelper.ts` (mirror `TBN-Server/src/common/uk-phone.ts`). The tradesperson "Update phone number" button is enabled only for a valid number that differs from the saved one; there is no confirm field. The sign-up forms still use the `+44`-prefixed `UKPhoneField`, validated by the same helper.
