#!/usr/bin/env node
// Picks one Unsplash landscape photo per service and per trade -> src/data/taxonomy/images.json
// Usage: node scripts/unsplash-images.mjs [serviceSlug ...] [--max=N]
// Resumable: slugs already in images.json are skipped. Throttled for the 50 req/hour demo limit.
// Unsplash API rules: hotlink urls.raw (never re-host), ping links.download_location once per chosen photo.
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TAXONOMY = join(root, 'src/data/taxonomy/taxonomy.json');
const OUT = join(root, 'src/data/taxonomy/images.json');
const API = 'https://api.unsplash.com';
const IMG_PARAMS = '&w=1200&q=80&fit=crop&auto=format';
const UTM = 'utm_source=the_builder_network&utm_medium=referral';

const envLine = readFileSync(join(root, '.env.local'), 'utf8').split(/\r?\n/).find((l) => l.startsWith('UNSPLASH_ACCESS_KEY='));
const KEY = envLine?.slice('UNSPLASH_ACCESS_KEY='.length).trim().replace(/^["']|["']$/g, '');
if (!KEY) throw new Error('UNSPLASH_ACCESS_KEY missing from .env.local');

const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith('--'));
const max = Number(args.find((a) => a.startsWith('--max='))?.slice(6) ?? Infinity);

// Hand-tuned search queries for names that search badly as-is (keyed by service or trade slug).
const QUERY = {
  engineer: 'structural engineer construction site',
  'party-wall': 'terraced houses brick wall',
  'bim-and-digital-construction': 'architect 3d model building design computer',
  utilities: 'utility pipes trench excavation',
  'plant-and-machinery': 'excavator construction machinery',
  'x-ray-and-non-destructive-testing': 'industrial inspection weld testing',
  'access-and-accessibility-specialist': 'wheelchair ramp home accessibility',
  'acoustic-and-sound-specialist': 'acoustic panels soundproofing room',
  'appliance-engineer': 'washing machine repair',
  'building-control-and-compliance': 'building inspector construction site',
  'building-services': 'mechanical electrical services plant room',
  cleaner: 'house cleaning',
  'construction-management': 'construction site manager',
  'energy-and-sustainability': 'energy efficient house',
  'hmo-and-landlord-compliance': 'rental house keys landlord',
  'home-automation': 'smart home control panel',
  'land-and-development': 'housing development land plot',
  'leak-detection': 'water leak pipe',
  'mep-contractor': 'mechanical electrical plumbing installation',
  'moving-services': 'moving boxes house removal',
  'noise-and-vibration': 'sound level meter',
  'outdoor-buildings': 'garden room shed',
  'planning-and-development': 'architectural plans drawings',
  'property-management': 'apartment building exterior',
  'quality-assurance-and-inspection': 'construction inspection clipboard',
  'site-investigation': 'soil drilling rig site',
  'temporary-works': 'construction props shoring',
  'traffic-and-transport': 'road traffic cones works',
  'wall-and-partition': 'interior stud wall partition construction',
  'yard-grounds-and-site-clearance': 'site clearance overgrown land',
  'zinc-lead-and-metal-roofing': 'metal standing seam roof',
  'property-restoration': 'house renovation restoration',
  'restoration-and-refurbishment': 'house refurbishment interior renovation',
  'timber-specialist': 'timber frame construction',
  'wood-treatment': 'wood preservative treatment timber',
  'water-treatment': 'water softener filtration system',
  'pool-and-spa': 'swimming pool hot tub',
  'lift-and-elevator': 'elevator lift installation',
};

// Words that describe the role, not the subject; they don't help match a photo.
const ROLE = new Set('specialist specialists contractor contractors installer installers installation fitter fitters engineer engineers technician technicians services service company consultant consultants maker makers expert experts and the of a an for to in on with by general domestic commercial residential'.split(' '));
const BUILD = new Set('construction builder building worker workers work working tools tool house home renovation repair site hardhat helmet roof wall pipe brick wood timber install installing'.split(' '));

const words = (s) => (s ?? '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
const keywords = (name) => words(name).filter((w) => !ROLE.has(w) && w.length > 2);
const text = (p) => words([p.alt_description, p.description, ...(p.tags ?? []).map((t) => t.title)].join(' '));
// Prefix match so "kitchen" hits "kitchens". Tie-breaks: keyword in the alt text we'll store,
// then construction words; equal scores keep Unsplash's relevance order.
const matches = (t, k) => t.some((w) => w.startsWith(k.slice(0, Math.max(4, k.length - 2))));
const score = (p, kws) => {
  const t = text(p);
  const alt = words(p.alt_description);
  const hits = kws.filter((k) => matches(t, k)).length;
  const altHit = kws.some((k) => matches(alt, k)) ? 0.5 : 0;
  const bonus = t.some((w) => BUILD.has(w)) ? 0.25 : 0;
  return { hits, total: hits + altHit + bonus };
};

const out = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { services: {}, trades: {} };
const used = new Set([...Object.values(out.services), ...Object.values(out.trades)].map((i) => i.unsplashId));
const save = () => {
  writeFileSync(OUT + '.tmp', JSON.stringify(out, null, 2) + '\n');
  renameSync(OUT + '.tmp', OUT);
};

let requests = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...m) => console.log(new Date().toISOString(), ...m);

async function api(url) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, { headers: { Authorization: `Client-ID ${KEY}`, 'Accept-Version': 'v1' } });
    } catch (e) {
      if (attempt >= 5) throw e;
      log(`network error (${e.message}), retrying in 30s`);
      await sleep(30_000);
      continue;
    }
    requests++;
    const remaining = Number(res.headers.get('x-ratelimit-remaining'));
    if (res.status === 403 && /rate limit/i.test(await res.clone().text())) {
      log('rate limited; sleeping 61 min');
      await sleep(61 * 60_000);
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url.split('?')[0]}`);
    const body = await res.json();
    log(`req #${requests} ok, remaining ${remaining}`);
    // ponytail: assume a full hour to reset; the API doesn't expose the reset time.
    if (Number.isFinite(remaining) && remaining <= 2) {
      log('near the hourly limit; sleeping 61 min');
      await sleep(61 * 60_000);
    }
    return body;
  }
}

const search = async (query) =>
  (await api(`${API}/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&per_page=30&content_filter=high`)).results ?? [];

const cleanAlt = (s) => {
  const a = (s ?? '').trim().replace(/\s+/g, ' ').replace(/\.$/, '');
  return a ? a[0].toUpperCase() + a.slice(1) : '';
};

// Best unused candidate; null when nothing reaches minHits.
function pick(cands, kws, minHits) {
  let best = null;
  for (const p of cands) {
    if (used.has(p.id)) continue;
    const s = score(p, kws);
    if (s.hits >= minHits && (!best || s.total > best.s.total)) best = { p, s };
  }
  return best?.p ?? null;
}

async function choose(p, name) {
  await api(p.links.download_location); // Unsplash rule: track the download once per chosen photo
  used.add(p.id);
  return {
    url: p.urls.raw + (p.urls.raw.includes('?') ? '' : '?') + IMG_PARAMS,
    unsplashId: p.id,
    alt: cleanAlt(p.alt_description) || cleanAlt(p.description) || `${name} at work`,
    photographer: p.user.name,
    photographerUrl: `${p.user.links.html}?${UTM}`,
  };
}

const tax = JSON.parse(readFileSync(TAXONOMY, 'utf8'));
let added = 0;
const done = () => added >= max;

for (const svc of tax.services) {
  if (done()) break;
  if (only.length && !only.includes(svc.slug)) continue;
  const trades = tax.trades.filter((t) => t.serviceSlug === svc.slug);
  const todo = trades.filter((t) => !out.trades[t.slug]);
  if (out.services[svc.slug] && !todo.length) continue;

  const svcKws = keywords(svc.name);
  const cands = await search(QUERY[svc.slug] ?? svc.name.replace(/[&,]/g, ' '));
  log(`service ${svc.slug}: ${cands.length} candidates`);

  if (!out.services[svc.slug]) {
    const p = pick(cands, svcKws, 0);
    if (p) {
      out.services[svc.slug] = await choose(p, svc.name);
      save();
      added++;
      log(`  service image ${p.id}`);
    } else log(`  no service image found for ${svc.slug}`);
  }

  for (const t of todo) {
    if (done()) break;
    const own = keywords(t.name).filter((k) => !svcKws.includes(k));
    // Trade name adds nothing beyond the service (e.g. "Domestic Plumber"): any good service photo will do.
    let p = own.length ? pick(cands, own, 1) : pick(cands, svcKws, 0);
    if (!p) {
      const more = await search(QUERY[t.slug] ?? t.name);
      p = pick(more, keywords(t.name), 1) ?? pick(more, keywords(t.name), 0) ?? pick(cands, svcKws, 0);
    }
    if (!p) {
      log(`  no image for trade ${t.slug}`);
      continue;
    }
    out.trades[t.slug] = await choose(p, t.name);
    save();
    added++;
    log(`  trade ${t.slug} -> ${p.id} (${out.trades[t.slug].alt})`);
  }
}

log(`finished: ${requests} requests this run; ${Object.keys(out.services).length}/${tax.services.length} services, ${Object.keys(out.trades).length}/${tax.trades.length} trades`);
