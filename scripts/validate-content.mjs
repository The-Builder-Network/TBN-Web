/**
 * Checks src/data/taxonomy/content/<service>.json against taxonomy.json and CONTENT.md rules.
 *   node scripts/validate-content.mjs [service-slug ...]   (no args = every content file present)
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src', 'data', 'taxonomy', 'content');
const { services, trades } = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'taxonomy', 'taxonomy.json'), 'utf8'));
const args = process.argv.slice(2);
const slugs = args.length ? args : readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));

const words = (v) => (Array.isArray(v) ? v : [v]).flatMap((x) => (typeof x === 'object' ? Object.values(x) : [x])).join(' ').split(/\s+/).filter(Boolean).length;
const money = /£\s?\d|\d+\s?(pounds|GBP|p\b)|\bper (hour|day|m2|metre)\b|\d+\s?%/i;
const errors = [];
const err = (s, m) => errors.push(`${s}: ${m}`);

for (const slug of slugs) {
  const svc = services.find((s) => s.slug === slug);
  if (!svc) { err(slug, 'not a service in taxonomy.json'); continue; }
  const file = path.join(dir, `${slug}.json`);
  if (!existsSync(file)) { err(slug, 'content file missing'); continue; }
  let c;
  try { c = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { err(slug, `invalid JSON: ${e.message}`); continue; }
  const s = c.service ?? {};
  for (const k of ['intro', 'whatTheyDo', 'metaDescription']) if (typeof s[k] !== 'string' || !s[k].trim()) err(slug, `service.${k} missing`);
  for (const k of ['typicalJobs', 'costFactors', 'accreditations', 'faqs']) if (!Array.isArray(s[k])) err(slug, `service.${k} must be an array`);
  if ((s.faqs ?? []).length < 4) err(slug, `service has ${(s.faqs ?? []).length} FAQs (need 4-5)`);
  const sw = words([s.intro, s.whatTheyDo, ...(s.typicalJobs ?? []), ...(s.costFactors ?? []), ...(s.accreditations ?? []), ...(s.faqs ?? [])]);
  if (sw < 380 || sw > 650) err(slug, `service page ${sw} words (target 400-600)`);
  if ((s.metaDescription ?? '').length > 155) err(slug, `service metaDescription ${s.metaDescription.length} chars (max 155)`);
  const expected = trades.filter((t) => t.serviceSlug === slug).map((t) => t.slug).sort();
  const got = Object.keys(c.trades ?? {}).sort();
  for (const t of expected) if (!got.includes(t)) err(slug, `trade ${t} missing`);
  for (const t of got) if (!expected.includes(t)) err(slug, `trade ${t} is not in this service`);
  for (const [t, v] of Object.entries(c.trades ?? {})) {
    for (const k of ['title', 'description', 'metaDescription']) if (typeof v[k] !== 'string' || !v[k].trim()) err(slug, `${t}.${k} missing`);
    if (!Array.isArray(v.details) || v.details.length < 2 || v.details.length > 3) err(slug, `${t} needs 2-3 detail sections`);
    if (!Array.isArray(v.faqs) || v.faqs.length < 3 || v.faqs.length > 4) err(slug, `${t} needs 3-4 FAQs`);
    const tw = words([v.title, v.description, ...(v.details ?? []), ...(v.faqs ?? [])]);
    if (tw < 230 || tw > 430) err(slug, `${t} ${tw} words (target 250-400)`);
    if ((v.metaDescription ?? '').length > 155) err(slug, `${t} metaDescription ${v.metaDescription.length} chars (max 155)`);
  }
  const text = JSON.stringify(c);
  const m = text.match(money);
  if (m) err(slug, `possible price/figure "${m[0]}" (no prices or statistics allowed)`);
}

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log(`content ok: ${slugs.length} service file(s)`);
