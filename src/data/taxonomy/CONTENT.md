# Service & trade content: authoring guide

One file per service: `content/<service-slug>.json`. Slugs come from `taxonomy.json` (never hand-edit that file; it is synced from TBN-Server).
Every trade of the service gets an entry. Samples to copy: `content/plumber.json`, `content/loft-conversion.json`.
Pages render a generated fallback when a file or entry is missing, so partial coverage is safe.

## Schema

```jsonc
{
  "service": {
    "intro": "",                 // ~100-120 words; ends with how TBN works for this service
    "whatTheyDo": "",            // ~80-100 words
    "typicalJobs": [""],         // 6-9 short bullets
    "costFactors": [""],         // 5-7 qualitative factors, never amounts
    "accreditations": [{ "name": "", "note": "" }], // only ones that genuinely apply; may be []
    "faqs": [{ "question": "", "answer": "" }],     // 4-5
    "metaDescription": ""        // <= 155 characters
  },
  "trades": {
    "<trade-slug>": {
      "title": "",               // the trade name
      "description": "",         // ~50-70 words
      "details": [{ "sectionTitle": "", "sectionText": "" }], // 2-3 sections, ~50-80 words each
      "faqs": [{ "question": "", "answer": "" }],             // 3-4
      "metaDescription": ""      // <= 155 characters
    }
  }
}
```

Length: service ~400-600 words across all fields; each trade ~250-400 words.

## Rules

- **UK English** (colour, licence, specialise, metres). Plain, friendly, practical; write for a homeowner, not a trade.
- **No prices, cost figures, day rates or percentages** (D22). Cost factors are qualitative only ("the size of the loft", "access to pipework").
- **No invented statistics** and no "most popular"/"X% of homes" claims. Real regulatory facts are fine.
- **No named competitors** or other marketplaces. Avoid product brand names; use generic terms ("roof window", not a brand).
- **Regulations and accreditations: only where they genuinely apply**, named correctly. Examples:
  Gas Safe Register (any gas work, legal requirement); WaterSafe / WRAS and the Water Supply (Water Fittings) Regulations 1999 (plumbing);
  Building Regulations parts (A structure, B fire, F ventilation, G hot water, H drainage, K stairs, L energy, P electrical in England);
  Party Wall etc. Act 1996 (England and Wales); NICEIC/NAPIT (electrical); FENSA/CERTASS (replacement windows and doors); RICS (surveyors);
  TrustMark (optional quality scheme). Say when rules differ in Scotland, Wales or Northern Ireland rather than implying England's rules apply UK-wide.
  If unsure a scheme applies, leave it out.
- **Safety-critical boundaries**: say clearly when a job needs a different regulated trade (e.g. gas work needs a Gas Safe engineer).
- **Only true claims about TBN**: homeowners post jobs free; verified tradespeople in the area express interest; the homeowner compares profiles
  and reviews, shortlists, messages, hires and leaves a review. Don't promise response times, guarantees, insurance, vetting beyond "verified", or quote counts.
- `metaDescription`: one sentence with the trade/service name and a call to action, <= 155 characters.
- Valid JSON (straight quotes, no trailing commas). Check word counts and meta length before committing.
