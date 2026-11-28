# Trades & Services v2: implementation plan

Status: **approved** (28 Nov 2026). All three rounds of answers are recorded (sections 2, 2b and 2c). Implementation in progress.
Source list: `services and trades.txt` (owner-supplied, final): **111 services, 662 trade entries, 629 unique names**. v2 keeps **Moving Services** on top of that list (section 4), which makes **112 services**.

---

## 1. What changes, in one paragraph

Today TBN has 37 services and 67 trades, and a **service** is the unit everything hangs off (job posting, matching, lead fees, tradesperson profiles). In v2 there are **111 services and 662 trades**, and the **trade becomes the primary input everywhere**:

- A homeowner picks a trade. The service is derived from it.
- A tradesperson picks trades. Leads go to the trades they picked first.
- Lead fees are set **per trade**.

Every page that describes a job, lead, quote, question or profile shows **trade + service**. All public service and trade pages are rebuilt with new content and stock images.

## 2. Decisions already made (from the owner, 28 Nov 2026)

| # | Decision |
|---|---|
| D1 | The list is final. Every trade lives under exactly **one** service. Duplicates are **reworded**, not merged or dropped (section 3). |
| D2 | Commercial, professional and infrastructure trades are in scope. |
| D3 | "Engineer" is a real service, containing only the engineers on the list. |
| D4 | Slugs are generated automatically. Every service and every trade gets its own page with content and a stock image. |
| D5 | The homepage "What service do you need?" field becomes a **type-ahead over all trades, grouped by service**. |
| D6 | The job stores **trade + derived service**. The funnel asks **service-tailored questions with trade-specific branches**. There is no "Other / not sure" option. |
| D7 | Question trees: a tailored tree per service; reuse existing trees where the topic matches; generic template elsewhere (description, photos, urgency, budget, postcode). |
| D8 | Tradesperson sign-up: **select service → pick trades**. Any number of services and trades. The 5-service minimum is removed. |
| D9 | Leads go to tradespeople **for the trades they selected**. Matching uses both, **trade first, then service** (section 6). |
| D10 | Lead fee **per trade**, sensible defaults, editable by admins. |
| D11 | Search and filters work by **both** service and trade. |
| D12 | The homepage shows 6 popular services plus "View all". The stats tile counts come from the data automatically. |
| D13 | `/trades` shows **trade cards with images**. `/services/:slug` lists its trades as **cards**. Each trade keeps its own page. |
| D14 | Test accounts can stay. Old taxonomy data may be wiped and rebuilt. No separate prod database is required (but see Risk R1). |
| D15 | Work **locally only**: commit after each medium-sized change, test end to end, no deploy until the owner says so. PM2/server untouched. |
| D16 | The handover docs pack is parked. The README and `.md` files in each repo are updated to the new model. |

## 2b. Second-round answers (28 Nov 2026)

| # | Decision |
|---|---|
| D17 | **The live Neon DB is the working database** (no users yet). Migrations, seeding and test data go straight to it. Accepted consequence: once the v2 migration runs, the **live site (still on v1 code) is broken until v2 is deployed**. |
| D18 | Rewording tables (section 3) **approved**, on condition they're handled end to end with no bugs: every name, slug, page, funnel entry point, fee and filter is covered by the check scripts (section 12, P1/P5). |
| D19 | Images come from **Unsplash** (the owner's app keys). They're used under Unsplash API rules (section 8). |
| D20 | Matching fallback threshold **N = 10**. The "Also send me related jobs in my service" toggle is **on** by default. |
| D21 | Content depth: service pages about 400-600 words, trade pages about 250-400 words. **The owner reviews a sample of 2 services and their trades** before the bulk run. |
| D22 | **No prices** anywhere in the content. |
| D23 | New generic questions approved: "Who is the work for?" and budget bands, as written in section 9. Budget is optional. |
| D24 | Requesting a quote from a tradesperson who doesn't list the job's trade is **allowed**, with a clear notice before sending (section 10). |
| D25 | **Moving Services is retained** as a service because nothing in the new list covers removals. Its trades have been reviewed (section 4). |
| D26 | **All existing jobs (real and test) are deleted** in the rebuild, together with their dependent records (section 5, data reset). User accounts stay. |
| D27 | Fee tiers in section 6 approved as defaults. |
| D28 | Picking a trade when asking a Q&A question is **optional**. |
| D29 | Popular services on the homepage: Builder & General Contractor, Plumber, Electrician, Roofer, Painter & Decorator, Kitchen Specialist. |

## 2c. Third-round answers (28 Nov 2026)

| # | Decision |
|---|---|
| D30 | After the reset, every tradesperson's wallet is set to **20 credits** with an admin adjustment, and the ledger history is kept. |
| D31 | The four unmatched old trades are **added**: Decking Installer → Landscaper, Conservatory Repair Specialist → Windows, Doors & Conservatories, Roof Cleaner → Roofer, Chimney Repair Specialist → Chimney & Fireplace Specialist. |
| D32 | Moving Services trades approved as listed in section 4 (6 trades). |
| D33 | The taxonomy lives in the master file. **Admins edit fees only.** |
| D34 | Losing all reviews in the reset is OK. |
| D35 | The homepage search starts **Post a job** for the chosen trade. |
| D36 | Tradesperson sign-up: **one service** on `/tradesnetwork`, trades chosen in the modal, plus an optional "Add trades from other services". |
| D37 | Trade pages get **both** CTAs: "Post a {trade} job" and "Find {trade}s near you". |
| D38 | **No Unsplash photo credits** are shown on the site for now; the owner will handle this with Unsplash. Images are still hotlinked from Unsplash, and download tracking still runs. |

**Final counts:** 112 services; 672 trades (662 from the list + 6 Moving Services + 4 restored old trades).

---

## 3. De-duplication: proposed rewording (needs approval)

Each repeated name stays as-is in the service where it fits best. Each other occurrence gets a distinct, realistic name so the option still exists. After this, **all 662 trade names and slugs are unique** (checked by script).

| Trade (as given) | Also listed under | Reworded there to | Original name kept under |
|---|---|---|---|
| Acoustic Engineer | Engineer | **Building Acoustics Engineer** | Acoustic & Sound Specialist |
| Asbestos Surveyor | Surveyor | **Hazardous Materials Surveyor** | Asbestos Specialist |
| Battery Storage Installer | Solar Energy | **Solar Battery Installer** | Renewable Energy |
| Building Services Engineer | Engineer | **Building Systems Engineer** | Building Services |
| Cabinet Maker | Carpenter & Joiner | **Built-in Cabinetry Carpenter** | Furniture & Cabinetry |
| Development Consultant | Planning & Development | **Development Planning Consultant** | Land & Development |
| Door Fitter | Carpenter & Joiner | **Internal Door Hanger** | Windows, Doors & Conservatories |
| Double Glazing Installer | Glazing & Glass | **Glazed Unit Replacement Specialist** | Windows, Doors & Conservatories |
| Drainage Contractor | Civil Works Contractor | **Civil Drainage Contractor** | Drainage & Sewer |
| Drainage Engineer | Engineer | **Drainage Design Engineer** | Drainage & Sewer |
| Drainage Surveyor | Surveyor | **Drainage Condition Surveyor** | Drainage & Sewer |
| Fire Engineer | Engineer | **Fire Protection Engineer** | Fire Safety |
| Highway Contractor | Civil Works Contractor | **Section 278 Highway Works Contractor** | Highway & Road Works |
| House Builder | Builder & General Contractor | **Custom Home Builder** | New Build Contractor |
| Kerbing Contractor | Groundworker | **Kerb & Edging Groundworker** | Highway & Road Works |
| Kitchen Joiner | Carpenter & Joiner | **Kitchen Carpenter** | Joiner |
| Lift Engineer | Engineer | **Vertical Transportation Engineer** | Lift & Elevator |
| Lighting Engineer | Engineer | **Lighting Design Engineer** | Lighting |
| Loft Conversion Builder | Builder & General Contractor | **Roof Extension Builder** | Loft Conversion |
| Metal Stud Partition Installer | Dry Lining & Drywall | **Metal Stud Framing Installer** | Wall & Partition |
| Party Wall Surveyor | Surveyor | **Neighbourly Matters Surveyor** | Party Wall |
| Refurbishment Contractor | Builder & General Contractor | **Renovation Builder** | Restoration & Refurbishment |
| Screeding Contractor | Concrete Specialist | **Structural Screed Contractor** | Flooring |
| Site Clearance Contractor | Demolition | **Post-Demolition Clearance Contractor** | Yard, Grounds & Site Clearance |
| Site Clearance Contractor | Waste Management & Clearance | **Bulk Waste Removal Contractor** | Yard, Grounds & Site Clearance |
| Solar PV Installer | Renewable Energy | **Renewable Energy Systems Installer** | Solar Energy |
| Steel Erector | Metal Fabrication & Steelwork | **Metalwork Installer** | Steelwork |
| Steel Fabricator | Welder & Fabricator | **Mild Steel Fabricator** | Metal Fabrication & Steelwork |
| Structural Steel Contractor | Metal Fabrication & Steelwork | **Steel Staircase & Balcony Fabricator** | Steelwork |
| Temporary Works Engineer | Engineer | **Propping & Shoring Engineer** | Temporary Works |
| Traffic Engineer | Engineer | **Traffic Signals Engineer** | Traffic & Transport |
| Underfloor Heating Engineer | Heating | **Heating Controls Engineer** | Underfloor Heating |
| Ventilation Engineer | Engineer | **Ventilation Design Engineer** | Air Conditioning & HVAC |

### Near-duplicates (not identical, but confusingly close): proposed rewording

| Trade (as given) | In service | Reworded to | Too close to |
|---|---|---|---|
| Stone Mason | Bricklayer & Mason | **Stone Wall Builder** | Stonemason (Stonemason) |
| Heat Recovery Ventilation Specialist | Air Conditioning & HVAC | **Heat Recovery Ventilation Designer** | Heat Recovery Ventilation Installer (Ventilation) |
| Timber Treatment Specialist | Timber Specialist | **Timber Preservation Specialist** | Timber Treatment Contractor (Wood Treatment) |
| Woodworm Treatment Specialist | Timber Specialist | **Timber Condition Specialist** | Woodworm Specialist (Wood Treatment) |
| Structural Steel Fabricator | Steelwork | **Structural Steelwork Fabricator** | Steel Fabricator (Metal Fabrication & Steelwork) |
| Solar PV Engineer | Solar Energy | **Solar PV Maintenance Engineer** | Solar PV Installer (Solar Energy) |

Six names are the same as a service name: Interior Designer, Joiner, MEP Contractor, New Build Contractor and Stonemason (and Plumber, Electrician and Gas Engineer as services). That's fine: the service page and the trade page get different content.

---

## 4. Old → new services (to reuse existing question trees)

The 37 old services and their question trees map onto **47 new services**. **64 new services** need new trees.

| Old service (tree) | Reused for new service(s) |
|---|---|
| architectural-services | Architect & Architectural Services |
| bathroom-fitting | Bathroom Specialist |
| bricklaying-repointing | Bricklayer & Mason |
| carpentry-joinery | Carpenter & Joiner, Joiner, Furniture & Cabinetry |
| carpets-lino-flooring | Flooring |
| central-heating | Heating, Underfloor Heating, Oil Heating |
| chimney-fireplace | Chimney & Fireplace Specialist |
| cleaning-services | Cleaner |
| conservatories + windows-door-fitting | Windows, Doors & Conservatories, Glazing & Glass |
| conversions | Basement & Cellar Specialist, Garage & Garage Doors |
| damp-proofing | Damp & Waterproofing (also seeds Mould Remediation) |
| demolition-clearance | Demolition, Waste Management & Clearance, Yard, Grounds & Site Clearance |
| driveways-paving | Driveway & Paving |
| electrical | Electrician |
| extensions | Builder & General Contractor |
| fascias-soffits-guttering | Guttering & Rainwater |
| fencing | Fencing & Gates |
| gardening-landscaping | Gardener & Grounds Maintenance, Landscaper |
| gas-works | Gas Engineer |
| groundwork-foundations | Groundworker, Foundation & Piling, Excavation & Earthworks |
| handyman | Handyman |
| insulation | Insulation |
| kitchen-fitting | Kitchen Specialist |
| locksmith | Locksmith |
| loft-conversion | Loft Conversion |
| new-build | New Build Contractor |
| painting-decorating | Painter & Decorator |
| plastering-rendering | Plasterer & Renderer |
| plumbing | Plumber |
| restoration-refurbishment | Restoration & Refurbishment, Property Restoration |
| roofing | Roofer, Zinc, Lead & Metal Roofing |
| security-systems | Alarm, CCTV & Security |
| stonemasonry | Stonemason |
| tiling | Tiler |
| tree-surgery | Tree & Arboricultural |
| **moving-services** | **Nothing in the new list covers removals → retained** as the 112th service, "Moving Services" (D25) |

### Moving Services: reviewed trades (proposed)

The old service had a single trade, "Moving Company". Proposed trades (all unique across the taxonomy):

| Trade | Covers |
|---|---|
| Moving Company | Full house moves with a crew and vehicle (old trade, kept) |
| Man and Van Service | Small moves, single items, student moves |
| Office Removals Contractor | Commercial and office relocations |
| Packing & Unpacking Service | Packing materials, packing and unpacking |
| Specialist Item Mover | Pianos, antiques, artwork, safes |
| Furniture Assembly Specialist | Flat-pack assembly and dismantling for moves |

### Old trades with no equivalent in the new list

Every other old trade has a match or close equivalent in v2 (e.g. Wardrobe Fitter → Wardrobe Installer, Fencer → Fencing Contractor, Tarmac Driveway Company → Tarmac Contractor). These four don't (Q-A2):

| Old trade | Old service | Closest v2 service if kept |
|---|---|---|
| Decking Installer | Carpentry & Joinery | Landscaper |
| Conservatory Repair Specialist | Conservatories | Windows, Doors & Conservatories |
| Roof Cleaner | Roofing | Roofer |
| Chimney Repair Specialist | Chimney & Fireplace | Chimney & Fireplace Specialist (Chimney Builder covers new chimneys, not repairs) |

---

## 5. Data model (TBN-Server, Prisma)

| Entity | Today | v2 |
|---|---|---|
| `Service` | slug, name, `leadFeeCredits` | slug, name, sort order. **No fee** (fee moves to trade) |
| `Trade` | slug, name, serviceSlug | slug, name, serviceSlug, **`leadFeeCredits`**, `active` |
| `TradespersonService` | (profile, serviceSlug, optional tradeSlug) | Replaced by **`TradespersonTrade`** (profile, tradeSlug), unique per pair. The service is derived via `Trade` |
| `Job` | serviceSlug required, tradeSlug optional (never sent) | **tradeSlug required** (FK to Trade). serviceSlug is stored, but **derived on the server** from the trade and never trusted from the client. The fee is copied from the trade at posting (rule unchanged) |
| `Question` (Q&A) | serviceSlug optional | Adds **tradeSlug** (optional). Service derived |
| `Lead` | — | Adds `matchType`: `TRADE` or `SERVICE` (why the trade got the lead, shown in the UI and used for fallback limits) |

A migration adds the new tables and columns. The seed is rebuilt from one **master taxonomy file** (section 7).

**Data reset (D26), run once on the live DB:**
- **Deleted:**
  - every job, with its attachments, leads, quotes, invites, conversations and messages
  - reviews and review replies
  - job-related notifications
  - credit requests
  - the old `Service`/`Trade`/`TradespersonService` rows
- **Kept:** users, profiles, verification state, Q&A questions and answers (their old service is remapped to the new service, trade left empty), payments and the Stripe event log.
- **Credits:** see Q-A1.
- **Tradesperson trades:** test tradespeople get trades mapped from their old services (old trade → nearest v2 trade). Anyone else re-selects on their profile, prompted by a banner.

## 6. Matching & lead fees

**Matching** is a proposal; the open parameter is in Q4.

1. **Tier 1 (trade match):** every approved, in-radius tradesperson who selected the job's **exact trade** gets a lead (`matchType=TRADE`).
2. **Tier 2 (service fallback):** if fewer than **N = 10** tradespeople matched in tier 1, also send it to in-radius tradespeople who selected **any trade in the same service** and left "Also send me related jobs in my service" switched on (default **on**). These leads have `matchType=SERVICE` and are labelled "Related to your trades".
3. Invites ("Request a quote") bypass matching as they do today.
4. When a tradesperson adds trades later, backfill uses the same rules.

**Lead fees:** set per trade. Defaults come from the service's tier, and every trade can be edited in Admin › Lead fees. That page is grouped by service, with search, a per-trade input and "set all trades in this service".

| Tier | Default credits | Services (examples) |
|---|---|---|
| Quick domestic | 4 | Handyman, Cleaner, Locksmith, Pest Control, TV, Satellite & Aerial, Appliance Engineer, Gardener & Grounds Maintenance |
| Standard trades | 7 | Painter & Decorator, Flooring, Tiler, Plasterer & Renderer, Carpenter & Joiner, Joiner, Fencing & Gates, Insulation, Guttering, Damp, Mould, Drainage, Glazing, Lighting, Ventilation … |
| Skilled / higher value | 12 | Electrician, Plumber, Gas Engineer, Heating, Roofer, Kitchen, Bathroom, Windows/Doors, Driveway, Landscaper, Solar/Renewable, Air Con, Security, Scaffolding, Steelwork … |
| Professional services | 10 | Architect, Surveyor, Engineer, Planning, Building Control, Energy & Sustainability, Party Wall, Interior Designer, BIM … |
| Major projects | 18 | Builder & General Contractor, Loft Conversion, Basement, Interior Fit-Out, Foundation & Piling, Civil Works, Highway & Road Works, Utilities, MEP … |
| Large builds | 22 | New Build Contractor, Construction Management |

The full per-trade table is generated with the master file and reviewable in the admin screen.

## 7. One source of truth for the taxonomy

Today the list is typed twice: `TBN-Web/src/constants/*.ts` and `TBN-Server/prisma/seed.ts`, which drift. In v2:

- **Master file:** `TBN-Server/prisma/data/taxonomy.json`. It holds services and trades (slug, name, service, default fee, sort order) and feeds the seed.
- **Generator script:** `pnpm taxonomy:sync` writes `TBN-Web/src/data/taxonomy/taxonomy.json`. The website reads only this file, so the two can't drift. A check script fails if they differ.
- **Web content** (page copy, FAQs, image credits) lives beside it in `TBN-Web/src/data/taxonomy/content/` (one file per service, holding the service and its trades).

## 8. Content & images

**Service page** (`/services/:serviceSlug`):
- hero with image
- intro of about 120 words
- "What a {service} does"
- trade **cards** (image, name, one-liner)
- typical jobs (bullets)
- what affects the cost (no prices, see Q6)
- accreditations to check (e.g. Gas Safe, NICEIC, RICS, CSCS, TrustMark: only where they genuinely apply)
- 4–5 FAQs
- related services
- "Post a job" CTA that opens the trade picker filtered to that service

**Trade page** (`/:serviceSlug/:tradeSlug`, same URL pattern as today):
- hero with image
- title and description
- 2–3 detail sections
- 3–4 FAQs
- other trades in this service
- "Post a {trade} job" CTA that starts the funnel with that trade

**Listing pages:** `/services` shows 111 service cards with images, A–Z and search. `/trades` shows 662 trade cards, filterable by service and searchable, with paging.

**Volume:** 111 service pages and 662 trade pages, about 770 pages of copy. It's written in batches by service, checked for UK accuracy (regulations, accreditations), and you review a sample batch first (see Q5).

**Images (Unsplash, D19).** The Unsplash API rules change the earlier "self-host" idea:

- **Hotlink, don't re-host.** Use the `images.unsplash.com` URLs the API returns, with size parameters such as `&w=800&h=600&fit=crop`. Copying the files to our S3 is not allowed under the API guidelines.
- **Attribution:** not shown on the site for now (D38). Photographer name and link are still stored with each image so credits can be switched on later.
- **Download tracking:** when we pick a photo, the script calls the photo's `download_location` endpoint once, as the rules require.
- **Rate limits:** a new ("demo") Unsplash app allows **50 requests an hour**. We need about 112 service searches plus up to 668 trade searches. The fetch script is **resumable and throttled**: one search per service returns up to 30 photos, which also supplies candidates for its trades, and trade-specific searches are only made where the service results don't fit. The run happens in the background over several hours while other work continues. Once attribution is live you can apply for production access in the Unsplash dashboard (5,000 requests an hour), which helps future refreshes.
- **Review:** every chosen photo is stored with its id, URL, photographer and link in the content files, and checked for relevance before it goes live. Duplicates are avoided within the same listing.
- **Keys:** only the **Access Key** is needed (the script runs at content time and never in the browser). It goes into a git-ignored local env file. The Secret Key isn't used. Because the keys were pasted in chat, regenerate them in the Unsplash dashboard when convenient.

---

## 9. Question funnels

- **Format:** the existing JSON question-tree format and renderer (`TBN-Web/src/data/post-job/*.json`, `QuestionRenderer`), so the funnel engine doesn't change shape.
- **New:** a tree can declare **trade entry points**, mapping each trade to the first question node. When the homeowner picks "Boiler Installer", the Heating tree starts at the boiler-installation branch. Trades without a specific branch start at the service's general first question.
- **Structure of every tree:**
  1. Trade-specific question(s), for example "What needs doing?" with options tailored to the trade.
  2. Service-shared detail questions: scope, size, property type, access and similar.
  3. **Who is the work for?** Home / rental property / business or commercial premises / development site. This is new and needed now that commercial work is in scope (D23).
  4. **Urgency:** Emergency (ASAP), within 2 weeks, within 1–3 months, flexible / planning stage.
  5. **Budget (optional, D23):** Under £500 / £500-£2,000 / £2,000-£10,000 / £10,000-£50,000 / Over £50,000 / Not sure yet.
  6. Headline, description, photos/plans, postcode, then account details if logged out. These are unchanged.
- **Reused trees (47 services):** keep the questions that still fit, add branches for the new trades, and drop branches for trades that no longer exist.
- **New trees (64 services):** tailored first questions per service and trade, plus the generic template.
- **Answers:** stored as readable `{question, answer}` pairs on the job, exactly as today, so leads and job pages keep rendering them.

---

## 10. Page-by-page changes

A shared **TradeServiceLabel** component shows "Kitchen Fitter · Kitchen Specialist" with a small icon or image, linking to the trade and service pages. It's used everywhere below for consistency.

### Public site
| Page | Change |
|---|---|
| Home hero search | Type-ahead over 662 trades, grouped by service with headings; keyboard-friendly; matches name and service. Selecting a trade + postcode → `/post-job?trade=…&postcode=…` |
| Home "Popular Home Services" | 6 services with images + "View all services" |
| Home stats tile | Counts read from the taxonomy (111 services, 662 trades) |
| `/services`, `/services/:slug` | Rebuilt (section 8); trades shown as cards |
| `/trades`, `/:service/:trade` | Rebuilt (section 8) |
| `/search` | Filters: Service → Trade (cascading), postcode, guarantee. Results show each tradesperson's trades grouped by service |
| Public tradesperson profile | Trades shown grouped by service (chips, linking to trade pages); "Request a quote" |
| Q&A list / question page / Ask modal | Ask: pick a **trade** (type-ahead, optional per D28), service derived. List: filter by service/trade. Question page: TradeServiceLabel + a "Post a {trade} job" CTA + a link to the trade page |
| Footer, sitemap.xml, SEO titles | Footer links to top services; sitemap generated from the taxonomy (≈775 URLs); titles and descriptions per page |
| Old URLs | The 37 old `/services/:old` and 67 old `/:service/:trade` URLs redirect to the mapped new page |

### Homeowner
| Page | Change |
|---|---|
| Post a job | Step 1 is the trade type-ahead (pre-filled from the homepage, a trade page or a service page). The header shows "{Trade} · {Service}". The trade can be changed, which restarts that service's tree |
| My jobs | Each card shows TradeServiceLabel, plus status counts as today |
| Job detail | Header shows TradeServiceLabel. Responses show each tradesperson's matching trade. The fee stays hidden from the homeowner |
| Messages | The conversation header shows the job title + trade |
| Request a quote (from a profile) | Pick an open job; matching jobs are listed first. If the job's trade isn't one of the tradesperson's trades, a notice appears before sending: "{Name} doesn't list *{Trade}* as one of their trades. They'll still get your request, but may not take on this kind of work." The homeowner can still send (D24) |
| Help / Ask a tradesperson | Uses the trade picker |
| Notifications & emails | Wording names the trade, e.g. "3 Kitchen Fitters are interested in *Fit a new kitchen*" |

### Tradesperson
| Page | Change |
|---|---|
| `/tradesnetwork` sign-up | "Select your service" (111) + postcode + email → the sign-up modal adds **"Choose your trades"** (multi-select within that service, at least 1) and can add trades from other services |
| Profile → **Trades** tab (was Services) | Grouped by service, type-ahead across all 662, add/remove any number, no minimum beyond 1 to receive leads; "Also send me related jobs in my service" toggle |
| My leads | Cards show TradeServiceLabel, a **"Your trade" / "Related"** badge (matchType), the fee in credits. New filter by service/trade |
| Lead detail | Header shows TradeServiceLabel; the fee is taken from the trade |
| Messages, notifications, emails | Trade-aware wording ("New Boiler Installer lead in Leeds") |
| Public profile preview | Same as the public page |

### Admin dashboard
| Page | Change |
|---|---|
| Lead fees | Per trade, grouped by service, search, bulk "set all in service", audit-logged |
| Jobs | Trade + service columns and filters |
| Tradesperson detail / Verifications | Trades grouped by service |
| Dashboard | Optional: jobs by service (top 10) |

### Server API
- **Endpoints:**
  - `POST /jobs` accepts `tradeSlug` (required) and derives the service.
  - Profile endpoints manage trades: `POST/DELETE /users/me/trades`.
  - `GET /taxonomy` exposes slugs, names and fees for admin and validation.
  - Search filters by `service` and/or `trade`.
  - Q&A accepts `tradeSlug`.
  - Admin endpoints set fees per trade and in bulk.
- **Validation:** every DTO validates slugs against the DB.
- **Notifications and emails:** templates include trade + service names.

---

## 11. Risks

| # | Risk | Mitigation |
|---|---|---|
| **R1** | Local dev and the live site share one Neon database. Running the v2 migration changes the live schema while the live server still runs v1 code. | **Accepted by the owner (D17):** the live site is broken from the migration until v2 is deployed. A pre-reset backup (`pg_dump`) is taken first so v1 data can be restored if needed. |
| R2 | About 770 pages of generated copy could contain inaccurate claims | No prices; accreditations only where certain; sample review by you before the bulk run |
| R3 | Stock images: wrong or irrelevant pictures, licensing | API search + manual check + stored credits; self-hosted |
| R4 | SEO: SPA pages aren't server-rendered, so 770 new pages may index poorly | Out of scope now; noted for later (prerendering) |
| R5 | Funnel regressions | Keep the renderer; add a tree validator script (every node reachable, every trade has an entry point, generic tail present) |

## 12. Phases (each ends with tests + a commit; local only)

| Phase | Scope | Done when |
|---|---|---|
| P0 | `pg_dump` backup of the live DB, baseline run of the app and the smoke script, Unsplash Access Key stored locally | Backup file saved; app and smoke script green |
| P1 | Master `taxonomy.json` (reworded list, slugs, default fees), sync + check scripts | Uniqueness and sync checks pass |
| P2 | Prisma migration + seed + data remap, Trade fees, TradespersonTrade, Job.tradeSlug, Lead.matchType, Question.tradeSlug | Migration applies cleanly; seed loads 111/662 |
| P3 | Server logic: job creation, matching (tier 1/2), search, Q&A, profile trades, admin fee endpoints, notification/email wording | Updated smoke script passes (post → trade match → service fallback → interest → shortlist → hire → review) |
| P4 | Web data layer + TradeServiceLabel + trade type-ahead component | Unit-level checks; no type errors |
| P5 | Funnel: trade-first entry, 47 adapted trees + 64 new trees, tree validator | Every one of the 662 trades can complete a job post in the browser (automated walk) |
| P6 | Public pages: home, `/services`, `/services/:slug`, `/trades`, trade pages, search, footer, sitemap, redirects | Visual check of the key pages; links resolve |
| P7 | Content + images: **2-service sample → your review → bulk** batches; resumable Unsplash fetch in the background | All service and trade pages have copy, an image and attribution |
| P8 | Tradesperson onboarding + Trades tab + leads/lead detail; homeowner jobs/job detail/messages/request-a-quote; Q&A; notifications/emails | End-to-end browser run as homeowner and tradesperson |
| P9 | Admin: lead fees per trade, jobs columns, tradesperson trades | Admin run |
| P10 | Docs: READMEs, `LEAD_MATCHING.md` rewrite, `.env.example`; full regression; report to you | You review; then a deploy plan |

---

## 13. Open questions (round 3)

Round 1 and 2 answers are recorded as D1-D29. Remaining:

- **Q-A1. Credits after the reset.** Leads and jobs are deleted, so reserved or charged credits point at nothing. Options:
  - (a) reset every tradesperson's wallet to the 20 welcome credits with an admin adjustment, keeping the ledger history (recommended)
  - (b) leave balances as they are
  - (c) wipe the ledger too.
- **Q-A2. The four old trades with no v2 equivalent** (Decking Installer, Conservatory Repair Specialist, Roof Cleaner, Chimney Repair Specialist): add them to the closest v2 service as shown in section 4, or drop them?
- **Q-A3. Moving Services trades:** approve the six trades in section 4, or change them?
- **Q-A4. Can admins edit the taxonomy?** Plan: the taxonomy is managed in the master file, and admins edit **fees only**. Should admins also add, rename or hide trades and services from the dashboard? That's significantly more work: it changes URLs, content and question trees.
- **Q-A5. Reviews.** Deleting all jobs also deletes all reviews (a review requires a hired job). Public profiles will show "No reviews yet". OK?
- **Q-A6. Homepage hero behaviour.** The search box has trade + postcode → Search. Should Search open **Post a job** for that trade (as now), or **Find tradespeople** filtered by that trade? Plan: Post a job, since that's the primary action.
- **Q-A7. Tradesperson sign-up.** On `/tradesnetwork`, "Select your service" picks **one** service and the modal then asks for trades in it, with "Add trades from other services" as an optional link. OK, or should the modal allow several services up front?
- **Q-A8. Trade page CTA.** "Post a {trade} job" plus postcode on every trade page, and "Find {trade}s near you" linking to search: both, or only post-a-job?
- **Q-A9. Unsplash attribution on cards.** Show the credit on every card (small text under the image) or only on hover/tap, with full credit on the page hero? Hover/tap is cleaner. Both satisfy the guidelines as long as the credit is reachable.

## Appendix A: v2 taxonomy after rewording (111 services, 662 unique trades; Moving Services from section 4 is added on top)

- **Access & Accessibility Specialist** (7): Access Consultant, Accessibility Auditor, Accessible Bathroom Installer, Accessible Kitchen Installer, Disabled Adaptation Contractor, Ramp Installer, Stairlift Installer
- **Acoustic & Sound Specialist** (5): Acoustic Consultant, Acoustic Engineer, Noise Assessment Consultant, Sound Insulation Installer, Sound Testing Specialist
- **Air Conditioning & HVAC** (6): Air Conditioning Engineer, Air Conditioning Installer, HVAC Contractor, HVAC Designer, Heat Recovery Ventilation Designer, Ventilation Engineer
- **Alarm, CCTV & Security** (6): Access Control Installer, Alarm Engineer, CCTV Installer, Door Entry Installer, Security Consultant, Security System Engineer
- **Appliance Engineer** (5): Dishwasher Engineer, Electric Cooker Engineer, Fridge Engineer, Oven Repair Engineer, Washing Machine Engineer
- **Architect & Architectural Services** (9): Architect, Architectural Consultant, Architectural Designer, Architectural Technician, Architectural Technologist, Conservation Architect, Residential Architect, Commercial Architect, Interior Architect
- **Asbestos Specialist** (5): Asbestos Consultant, Asbestos Management Surveyor, Asbestos Removal Contractor, Asbestos Sampling Specialist, Asbestos Surveyor
- **Bathroom Specialist** (5): Bathroom Designer, Bathroom Fitter, Bathroom Renovation Contractor, Shower Installer, Wet Room Installer
- **Basement & Cellar Specialist** (4): Basement Conversion Contractor, Basement Waterproofing Specialist, Cellar Conversion Contractor, Tanking Specialist
- **BIM & Digital Construction** (6): BIM Coordinator, BIM Manager, BIM Modeller, CAD Technician, Digital Construction Manager, Revit Technician
- **Bricklayer & Mason** (5): Blockwork Contractor, Bricklayer, Brick Repair Specialist, Repointing Specialist, Stone Wall Builder
- **Builder & General Contractor** (9): Commercial Builder, Extension Builder, General Builder, Custom Home Builder, Industrial Builder, Roof Extension Builder, New Build Contractor, Renovation Builder, Residential Builder
- **Building Control & Compliance** (5): Building Control Consultant, Building Regulations Consultant, Building Safety Consultant, Registered Building Control Approver, Registered Building Inspector
- **Building Services** (5): Building Services Consultant, Building Services Contractor, Building Services Engineer, Facilities Engineer, MEP Consultant
- **Carpenter & Joiner** (9): Built-in Cabinetry Carpenter, Carpenter, Internal Door Hanger, First Fix Carpenter, Joiner, Kitchen Carpenter, Second Fix Carpenter, Staircase Carpenter, Timber Frame Carpenter
- **Ceiling Specialist** (4): Acoustic Ceiling Installer, False Ceiling Installer, Metal Ceiling Installer, Suspended Ceiling Installer
- **Chimney & Fireplace Specialist** (5): Chimney Builder, Chimney Sweep, Fireplace Installer, Flue Installer, Stove Installer
- **Civil Works Contractor** (6): Civil Engineering Contractor, Concrete Works Contractor, Civil Drainage Contractor, Section 278 Highway Works Contractor, Infrastructure Contractor, Roadworks Contractor
- **Cleaner** (6): After-Builders Cleaner, Carpet Cleaner, Commercial Cleaner, Construction Site Cleaner, Domestic Cleaner, Window Cleaner
- **Cladding & Façade Specialist** (6): Aluminium Cladding Installer, Cladding Contractor, Curtain Walling Specialist, Façade Consultant, Façade Installer, Rainscreen Cladding Installer
- **Concrete Specialist** (6): Concrete Contractor, Concrete Cutting Specialist, Concrete Repair Specialist, Concrete Pumping Contractor, Reinforced Concrete Contractor, Structural Screed Contractor
- **Conservation & Heritage** (5): Conservation Contractor, Heritage Builder, Heritage Consultant, Listed Building Consultant, Restoration Specialist
- **Construction Management** (6): Construction Manager, Contracts Manager, Project Director, Project Manager, Site Manager, Site Supervisor
- **Damp & Waterproofing** (6): Damp Investigation Specialist, Damp Proofing Contractor, Damp Surveyor, Mould Treatment Specialist, Rising Damp Specialist, Waterproofing Contractor
- **Demolition** (5): Controlled Demolition Contractor, Demolition Contractor, Interior Strip-Out Contractor, Soft Strip Contractor, Post-Demolition Clearance Contractor
- **Drainage & Sewer** (6): CCTV Drain Survey Specialist, Drain Cleaner, Drainage Contractor, Drainage Engineer, Drainage Surveyor, Sewer Repair Specialist
- **Driveway & Paving** (6): Asphalt Contractor, Block Paving Contractor, Driveway Contractor, Patio Installer, Resin Driveway Installer, Tarmac Contractor
- **Dry Lining & Drywall** (4): Dry Liner, Drywall Contractor, Metal Stud Framing Installer, Plasterboard Installer
- **Electrician** (10): Commercial Electrician, Domestic Electrician, Electrical Contractor, Electrical Inspector, Electrical Testing Engineer, Emergency Electrician, EV Charger Installer, Industrial Electrician, Lighting Electrician, Smart Home Electrician
- **Energy & Sustainability** (9): BREEAM Consultant, Carbon Consultant, Domestic Energy Assessor, Energy Consultant, EPC Assessor, Retrofit Assessor, Retrofit Coordinator, SAP Assessor, Sustainability Consultant
- **Engineer** (39): Building Acoustics Engineer, Architectural Engineer, Bridge Engineer, Building Systems Engineer, Civil Engineer, Coastal Engineer, Construction Engineer, Drainage Design Engineer, Electrical Engineer, Energy Engineer, Environmental Engineer, Façade Engineer, Fire Protection Engineer, Flood Risk Engineer, Forensic Engineer, Foundation Engineer, Geotechnical Engineer, Highway Engineer, Hydraulic Engineer, Infrastructure Engineer, Vertical Transportation Engineer, Lighting Design Engineer, Mechanical Engineer, MEP Engineer, Public Health Engineer, Railway Engineer, Renewable Energy Engineer, Road Engineer, Security Engineer, Site Engineer, Structural Engineer, Propping & Shoring Engineer, Traffic Signals Engineer, Transport Engineer, Tunnel Engineer, Utilities Engineer, Ventilation Design Engineer, Water Engineer, Welding Engineer
- **Excavation & Earthworks** (6): Earthworks Contractor, Excavation Contractor, Groundworks Contractor, Mini Digger Operator, Plant Operator, Trenching Contractor
- **Fencing & Gates** (6): Automated Gate Installer, Electric Gate Installer, Fencing Contractor, Gate Installer, Security Fencing Contractor, Timber Fencing Contractor
- **Fire Safety** (9): Fire Alarm Engineer, Fire Consultant, Fire Door Inspector, Fire Door Installer, Fire Engineer, Fire Risk Assessor, Fire Stopping Contractor, Passive Fire Protection Contractor, Sprinkler Engineer
- **Flooring** (9): Carpet Fitter, Epoxy Flooring Contractor, Floor Sanding Specialist, Laminate Floor Installer, Parquet Flooring Specialist, Resin Flooring Contractor, Screeding Contractor, Vinyl Floor Installer, Wood Flooring Installer
- **Foundation & Piling** (5): Foundation Contractor, Mini Piling Contractor, Piling Contractor, Raft Foundation Contractor, Underpinning Contractor
- **Furniture & Cabinetry** (5): Bespoke Furniture Maker, Cabinet Maker, Fitted Furniture Installer, Furniture Restorer, Wardrobe Installer
- **Garage & Garage Doors** (5): Garage Builder, Garage Conversion Contractor, Garage Door Installer, Garage Door Repairer, Roller Shutter Installer
- **Gardener & Grounds Maintenance** (5): Gardener, Garden Maintenance Contractor, Grounds Maintenance Contractor, Hedge Cutting Specialist, Lawn Care Specialist
- **Gas Engineer** (6): Boiler Engineer, Commercial Gas Engineer, Domestic Gas Engineer, Gas Boiler Installer, Gas Boiler Service Engineer, LPG Engineer
- **Glazing & Glass** (6): Glazed Unit Replacement Specialist, Glass Balustrade Installer, Glass Repair Specialist, Glazier, Shopfront Glazier, Shower Screen Installer
- **Groundworker** (5): Drainage Groundworker, Foundation Groundworker, General Groundworker, Kerb & Edging Groundworker, Site Preparation Contractor
- **Guttering & Rainwater** (5): Fascia Installer, Gutter Cleaner, Gutter Installer, Gutter Repairer, Soffit Installer
- **Handyman** (3): General Handyman, Home Maintenance Handyman, Property Repair Handyman
- **Heating** (6): Boiler Installer, Central Heating Engineer, Heating Engineer, Heat Pump Engineer, Radiator Installer, Heating Controls Engineer
- **Highway & Road Works** (6): Highway Contractor, Kerbing Contractor, Line Marking Contractor, Road Maintenance Contractor, Road Surfacing Contractor, Street Works Contractor
- **HMO & Landlord Compliance** (5): HMO Consultant, HMO Licensing Consultant, HMO Planning Consultant, Landlord Compliance Consultant, Property Licensing Consultant
- **Home Automation** (5): Automated Blind Installer, Home Automation Engineer, Smart Heating Installer, Smart Home Installer, Smart Lighting Installer
- **Insulation** (6): Acoustic Insulation Installer, Cavity Wall Insulation Installer, External Wall Insulation Installer, Internal Wall Insulation Installer, Loft Insulation Installer, Roof Insulation Installer
- **Interior Designer** (5): Commercial Interior Designer, Hospitality Interior Designer, Interior Designer, Residential Interior Designer, Retail Interior Designer
- **Interior Fit-Out** (5): Commercial Fit-Out Contractor, Office Fit-Out Contractor, Restaurant Fit-Out Contractor, Retail Fit-Out Contractor, Shopfitting Contractor
- **Irrigation** (3): Garden Irrigation Installer, Irrigation Contractor, Irrigation Engineer
- **Joiner** (7): Architectural Joiner, Bespoke Joiner, Bench Joiner, Door Joiner, Kitchen Joiner, Staircase Joiner, Window Joiner
- **Kitchen Specialist** (5): Kitchen Designer, Kitchen Fitter, Kitchen Installer, Kitchen Renovation Contractor, Kitchen Worktop Installer
- **Land & Development** (5): Development Consultant, Land Acquisition Consultant, Land Appraisal Consultant, Land Consultant, Land Planning Consultant
- **Landscape Architect & Designer** (4): Garden Designer, Landscape Architect, Landscape Consultant, Landscape Designer
- **Landscaper** (4): Hard Landscaper, Landscape Contractor, Soft Landscaper, Turf Installer
- **Leak Detection** (4): Gas Leak Detection Specialist, Leak Detection Engineer, Thermal Imaging Leak Specialist, Water Leak Detection Specialist
- **Lift & Elevator** (5): Escalator Engineer, Lift Engineer, Lift Installer, Lift Maintenance Engineer, Platform Lift Engineer
- **Lighting** (5): Architectural Lighting Designer, Emergency Lighting Engineer, Exterior Lighting Installer, Lighting Designer, Lighting Engineer
- **Locksmith** (5): Auto Locksmith, Commercial Locksmith, Domestic Locksmith, Emergency Locksmith, Safe Engineer
- **Loft Conversion** (4): Dormer Loft Contractor, Loft Conversion Builder, Loft Conversion Specialist, Loft Ladder Installer
- **Maintenance & Property Maintenance** (5): Building Maintenance Contractor, Commercial Maintenance Contractor, Facilities Maintenance Contractor, Planned Maintenance Contractor, Reactive Maintenance Contractor
- **MEP Contractor** (4): Electrical Services Contractor, Mechanical Services Contractor, MEP Contractor, Public Health Services Contractor
- **Metal Fabrication & Steelwork** (6): Architectural Metalworker, Metal Fabricator, Steel Staircase & Balcony Fabricator, Metalwork Installer, Steel Fabricator, Welder
- **Mould Remediation** (3): Condensation Treatment Specialist, Mould Removal Contractor, Mould Survey Specialist
- **Network & Data Cabling** (5): Data Cabling Installer, Fibre Optic Installer, Network Engineer, Structured Cabling Contractor, Telecoms Installer
- **New Build Contractor** (5): Apartment Builder, Commercial New Build Contractor, House Builder, Residential Development Contractor, Self-Build Contractor
- **Noise & Vibration** (4): Noise Consultant, Noise Survey Specialist, Vibration Consultant, Vibration Monitoring Specialist
- **Oil Heating** (4): Oil Boiler Engineer, Oil Boiler Installer, Oil Boiler Service Engineer, Oil Tank Installer
- **Outdoor Buildings** (5): Garden Office Builder, Log Cabin Installer, Outbuilding Contractor, Shed Builder, Summer House Installer
- **Painter & Decorator** (6): Commercial Decorator, Exterior Painter, Interior Painter, Paint Sprayer, Painter, Wallpaper Installer
- **Party Wall** (2): Party Wall Consultant, Party Wall Surveyor
- **Pest Control** (4): Bird Control Specialist, Insect Control Specialist, Pest Controller, Rodent Control Specialist
- **Plasterer & Renderer** (6): External Renderer, Lime Plasterer, Plasterer, Rendering Contractor, Skimming Specialist, Venetian Plaster Specialist
- **Plumber** (6): Bathroom Plumber, Commercial Plumber, Domestic Plumber, Emergency Plumber, Pipe Fitter, Plumbing Contractor
- **Planning & Development** (8): Development Planning Consultant, Planning Agent, Planning Consultant, Planning Enforcement Consultant, Planning Permission Consultant, Town Planner, Urban Designer, Urban Planner
- **Plant & Machinery** (6): Crane Operator, Digger Operator, Excavator Operator, Forklift Operator, Heavy Plant Operator, Plant Hire Contractor
- **Pool & Spa** (4): Hot Tub Installer, Pool Engineer, Pool Maintenance Specialist, Swimming Pool Builder
- **Property Management** (7): Block Manager, Building Manager, Commercial Property Manager, Estate Manager, Facilities Manager, HMO Manager, Residential Property Manager
- **Property Restoration** (4): Fire Damage Restoration Contractor, Flood Damage Restoration Contractor, Period Property Restorer, Property Restoration Contractor
- **Quality Assurance & Inspection** (5): Clerk of Works, Construction Quality Inspector, Quality Assurance Consultant, Quality Control Inspector, Site Inspector
- **Refrigeration** (4): Commercial Refrigeration Engineer, Cold Room Engineer, Refrigeration Engineer, Refrigeration Installer
- **Renewable Energy** (6): Air Source Heat Pump Installer, Battery Storage Installer, Ground Source Heat Pump Installer, Renewable Energy Consultant, Renewable Energy Systems Installer, Solar Thermal Installer
- **Restoration & Refurbishment** (4): Commercial Refurbishment Contractor, Heritage Restoration Contractor, Refurbishment Contractor, Residential Refurbishment Contractor
- **Roofer** (9): Commercial Roofer, Flat Roofer, GRP/Fibreglass Roofer, Lead Roofer, Metal Roofer, Pitched Roofer, Roof Repair Specialist, Slate Roofer, Tile Roofer
- **Scaffolding** (4): Commercial Scaffolder, Domestic Scaffolder, Scaffolding Contractor, Temporary Roof Scaffolder
- **Septic & Sewage Systems** (4): Cesspit Specialist, Septic Tank Installer, Septic Tank Maintenance Contractor, Sewage Treatment Plant Installer
- **Site Investigation** (5): Borehole Contractor, Contaminated Land Specialist, Geotechnical Investigation Contractor, Ground Investigation Contractor, Soil Testing Specialist
- **Solar Energy** (4): Solar Battery Installer, Solar Panel Installer, Solar PV Maintenance Engineer, Solar PV Installer
- **Steelwork** (4): Steel Erector, Steel Fixer, Structural Steel Contractor, Structural Steelwork Fabricator
- **Stonemason** (3): Natural Stone Installer, Stone Restoration Specialist, Stonemason
- **Surveyor** (34): Hazardous Materials Surveyor, Boundary Surveyor, Building Pathology Surveyor, Building Surveyor, Chartered Building Surveyor, Commercial Property Surveyor, Condition Surveyor, Defect Surveyor, Dilapidations Surveyor, Drainage Condition Surveyor, Drone Surveyor, Engineering Surveyor, Geomatics Surveyor, Heritage Building Surveyor, Highway Surveyor, Home Surveyor, Land Surveyor, Laser Scanning Surveyor, Measured Building Surveyor, Neighbourly Matters Surveyor, Property Surveyor, Quantity Surveyor, Residential Surveyor, Rights of Light Surveyor, Roof Surveyor, Snagging Surveyor, Stock Condition Surveyor, Structural Survey Specialist, Topographical Surveyor, Traffic Surveyor, Parking Stress Surveyor, Transport Survey Specialist, Underground Utility Surveyor, Valuation Surveyor
- **Temporary Works** (5): Formwork Designer, Temporary Works Coordinator, Temporary Works Designer, Temporary Works Engineer, Temporary Works Supervisor
- **Tiler** (8): Bathroom Tiler, Ceramic Tiler, Commercial Tiler, Floor Tiler, Mosaic Tiler, Natural Stone Tiler, Porcelain Tiler, Wall Tiler
- **Timber Specialist** (4): Timber Frame Contractor, Timber Repair Specialist, Timber Preservation Specialist, Timber Condition Specialist
- **Traffic & Transport** (9): Parking Consultant, Parking Survey Specialist, Road Safety Consultant, Traffic Consultant, Traffic Engineer, Traffic Survey Contractor, Transport Consultant, Transport Planner, Travel Plan Consultant
- **Tree & Arboricultural** (5): Arboricultural Consultant, Arboricultural Surveyor, Arborist, Tree Consultant, Tree Surgeon
- **TV, Satellite & Aerial** (3): Aerial Installer, Satellite Installer, TV Aerial Engineer
- **Underfloor Heating** (3): Electric Underfloor Heating Installer, Underfloor Heating Engineer, Wet Underfloor Heating Installer
- **Utilities** (6): Electricity Utility Contractor, Gas Utility Contractor, Multi-Utility Contractor, Telecom Utility Contractor, Utility Diversion Contractor, Water Main Contractor
- **Ventilation** (5): Commercial Ventilation Engineer, Domestic Ventilation Engineer, Extract Ventilation Installer, Heat Recovery Ventilation Installer, MVHR Engineer
- **Wall & Partition** (5): Acoustic Partition Installer, Glass Partition Installer, Metal Stud Partition Installer, Movable Wall Installer, Office Partition Installer
- **Waste Management & Clearance** (5): Builders Waste Clearance, House Clearance Contractor, Rubbish Removal Contractor, Bulk Waste Removal Contractor, Skip Hire Company
- **Water Treatment** (5): Legionella Consultant, Legionella Risk Assessor, Water Hygiene Consultant, Water Softener Installer, Water Treatment Engineer
- **Welder & Fabricator** (6): Aluminium Fabricator, Architectural Welder, MIG Welder, Mild Steel Fabricator, Structural Welder, TIG Welder
- **Windows, Doors & Conservatories** (9): Aluminium Window Installer, Bifold Door Installer, Composite Door Installer, Conservatory Installer, Door Fitter, Double Glazing Installer, Sash Window Specialist, UPVC Window Installer, Window Fitter
- **Wood Treatment** (4): Dry Rot Specialist, Timber Treatment Contractor, Wet Rot Specialist, Woodworm Specialist
- **X-Ray & Non-Destructive Testing** (5): Concrete X-Ray Specialist, Non-Destructive Testing Engineer, Structural NDT Specialist, Ultrasonic Testing Specialist, Weld Inspection Specialist
- **Yard, Grounds & Site Clearance** (5): Grounds Clearance Contractor, Land Clearance Contractor, Site Clearance Contractor, Vegetation Clearance Contractor, Yard Maintenance Contractor
- **Zinc, Lead & Metal Roofing** (6): Copper Roofing Specialist, Leadwork Specialist, Metal Roofing Contractor, Standing Seam Roofing Specialist, Zinc Cladding Installer, Zinc Roofing Specialist
