/**
 * Typed access to the v2 taxonomy (112 services, 672 trades).
 *
 * Data comes from `src/data/taxonomy/` (synced from TBN-Server, never hand-edit).
 * `content/<service>.json` is optional: content getters fall back to copy
 * generated from the names. Images come from CloudFront only for slugs in
 * `image-manifest.json`; otherwise callers show the service icon.
 */
import { useQuery } from "@tanstack/react-query";
import taxonomy from "@/data/taxonomy/taxonomy.json";
import legacy from "@/data/taxonomy/taxonomy-legacy.json";
import imageManifest from "@/data/taxonomy/image-manifest.json";

// ── Types ───────────────────────────────────────────────────

export interface Service {
  slug: string;
  name: string;
  sortOrder: number;
}

export interface Trade {
  slug: string;
  name: string;
  serviceSlug: string;
  leadFeeCredits: number;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface ServiceContent {
  intro: string;
  whatTheyDo: string;
  typicalJobs: string[];
  costFactors: string[];
  accreditations: { name: string; note: string }[];
  faqs: Faq[];
  metaDescription: string;
}

export interface TradeContent {
  title: string;
  description: string;
  details: { sectionTitle: string; sectionText: string }[];
  faqs: Faq[];
  metaDescription: string;
}

interface ContentFile {
  service?: Partial<ServiceContent>;
  trades?: Record<string, Partial<TradeContent>>;
}

// ── Core data ───────────────────────────────────────────────

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name);

/** All services, A–Z. */
export const services: Service[] = [...taxonomy.services].sort(byName);
/** All trades, A–Z. */
export const trades: Trade[] = [...taxonomy.trades].sort(byName);

export const serviceCount = services.length;
export const tradeCount = trades.length;

const serviceMap = new Map(services.map((s) => [s.slug, s]));
const tradeMap = new Map(trades.map((t) => [t.slug, t]));
const tradesByService = new Map<string, Trade[]>();
for (const t of trades) {
  const list = tradesByService.get(t.serviceSlug) ?? [];
  list.push(t);
  tradesByService.set(t.serviceSlug, list);
}

export const getService = (slug?: string | null) =>
  slug ? serviceMap.get(slug) : undefined;
export const getTrade = (slug?: string | null) =>
  slug ? tradeMap.get(slug) : undefined;
export const tradesOfService = (serviceSlug?: string | null): Trade[] =>
  (serviceSlug && tradesByService.get(serviceSlug)) || [];
export const serviceOfTrade = (tradeSlug?: string | null) =>
  getService(getTrade(tradeSlug)?.serviceSlug);

export const serviceUrl = (serviceSlug: string) => `/services/${serviceSlug}`;
export const tradeUrl = (trade: Pick<Trade, "slug" | "serviceSlug">) =>
  `/${trade.serviceSlug}/${trade.slug}`;

/** The six homepage services (D29). */
export const POPULAR_SERVICE_SLUGS = [
  "builder-and-general-contractor",
  "plumber",
  "electrician",
  "roofer",
  "painter-and-decorator",
  "kitchen-specialist",
];

// ── Legacy (v1) slugs ───────────────────────────────────────

const legacyServices: Record<string, string> = legacy.services;
const legacyTrades: Record<string, string> = legacy.trades;

/** v1 service slug → v2 service (undefined if unknown). */
export const legacyService = (oldSlug?: string | null) =>
  oldSlug ? getService(legacyServices[oldSlug]) : undefined;
/** v1 trade slug → v2 trade (undefined if unknown). */
export const legacyTrade = (oldSlug?: string | null) =>
  oldSlug ? getTrade(legacyTrades[oldSlug]) : undefined;

// ── Search ──────────────────────────────────────────────────

export interface TradeGroup {
  service: Service;
  trades: Trade[];
}

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and");

/**
 * Trades matching every word of `query` (in the trade or its service name),
 * grouped by service A–Z. Empty query returns everything.
 */
export function searchTrades(
  query = "",
  opts: { serviceSlug?: string } = {},
): TradeGroup[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  const groups: TradeGroup[] = [];
  for (const service of services) {
    if (opts.serviceSlug && service.slug !== opts.serviceSlug) continue;
    const matches = tradesOfService(service.slug).filter((t) => {
      const hay = norm(`${t.name} ${service.name}`);
      return words.every((w) => hay.includes(w));
    });
    if (matches.length) groups.push({ service, trades: matches });
  }
  return groups;
}

// ── Display helpers ─────────────────────────────────────────

/** "Kitchen Fitter" → "Kitchen Fitters", "Moving Company" → "Moving Companies". */
export function pluralise(name: string) {
  if (/[^aeiou]y$/i.test(name)) return name.slice(0, -1) + "ies";
  if (/(s|x|ch|sh)$/i.test(name)) return name + "es";
  return name + "s";
}

/** "an" before vowel sounds, for "Hire an Electrician". */
export const article = (name: string) => (/^[aeiou]/i.test(name) ? "an" : "a");

// ── Images ──────────────────────────────────────────────

// CloudFront base, e.g. https://dxxxx.cloudfront.net (unset → no images yet)
const IMAGE_BASE = String(import.meta.env.VITE_TAXONOMY_IMAGE_BASE ?? "").replace(/\/+$/, "");
const imageSlugs = {
  services: new Set<string>(imageManifest.services),
  trades: new Set<string>(imageManifest.trades),
};
const imageUrl = (kind: "services" | "trades", slug: string) =>
  IMAGE_BASE && imageSlugs[kind].has(slug)
    ? `${IMAGE_BASE}/taxonomy/${kind}/${slug}.webp`
    : null;

/** Service image URL, or null (render the icon placeholder). */
export const serviceImage = (slug: string): string | null =>
  imageUrl("services", slug);
/** Trade image URL, falling back to its service's image, or null. */
export const tradeImage = (slug: string): string | null =>
  imageUrl("trades", slug) ?? serviceImage(getTrade(slug)?.serviceSlug ?? "");

// ── Content ─────────────────────────────────────────────────

const contentLoaders = import.meta.glob<ContentFile>(
  "../data/taxonomy/content/*.json",
  { import: "default" },
);

async function loadContentFile(serviceSlug: string): Promise<ContentFile> {
  const load = contentLoaders[`../data/taxonomy/content/${serviceSlug}.json`];
  if (!load) return {};
  try {
    return await load();
  } catch {
    return {};
  }
}

export function fallbackServiceContent(service: Service): ServiceContent {
  const n = service.name;
  const lower = n.toLowerCase();
  const tradeNames = tradesOfService(service.slug).map((t) => t.name);
  return {
    intro: `Looking for ${article(n)} ${lower}? The Builder Network connects you with trusted local professionals for ${lower} work. Post your job for free, tell us what you need, and hear from tradespeople in your area who are interested in the work.`,
    whatTheyDo: `${n} professionals cover a range of specialist trades, including ${tradeNames.slice(0, 4).join(", ")}${tradeNames.length > 4 ? " and more" : ""}. Choose the trade that best matches your job so the right people see it.`,
    typicalJobs: [],
    costFactors: [
      "The size and complexity of the job",
      "Materials and finishes you choose",
      "Access to the work area",
      "How soon you need the work done",
    ],
    accreditations: [],
    faqs: [
      {
        question: `How do I find ${article(n)} ${lower} near me?`,
        answer: `Post your job on The Builder Network with your postcode. Local tradespeople who offer the work can then express interest, and you choose who to contact.`,
      },
      {
        question: "Is it free to post a job?",
        answer: "Yes. Posting a job is free for homeowners.",
      },
      {
        question: "What should I check before hiring?",
        answer:
          "Read reviews, check any accreditations relevant to the work, ask for a written quote and agree the scope before work starts.",
      },
    ],
    metaDescription: `Find trusted ${lower} professionals near you. Post a job free and get matched with local tradespeople on The Builder Network.`,
  };
}

export function fallbackTradeContent(trade: Trade): TradeContent {
  const n = trade.name;
  const lower = n.toLowerCase();
  const service = getService(trade.serviceSlug)?.name ?? "";
  return {
    title: `Find ${article(n)} ${lower} near you`,
    description: `Need ${article(n)} ${lower}? Post your job for free and hear from local ${pluralise(lower)} who are interested in the work.`,
    details: [
      {
        sectionTitle: `What ${article(n)} ${lower} does`,
        sectionText: `${pluralise(n)} are specialists within ${service}. Describe your job in as much detail as you can, including photos, so the right tradespeople can understand the work.`,
      },
      {
        sectionTitle: "How to hire with confidence",
        sectionText:
          "Compare profiles and reviews, ask questions before you commit, and agree the scope and a written quote before any work begins.",
      },
    ],
    faqs: [
      {
        question: `How do I find ${article(n)} ${lower} near me?`,
        answer: `Post your job with your postcode. Local ${pluralise(lower)} can express interest, and you decide who to speak to.`,
      },
      {
        question: "Is it free to post a job?",
        answer: "Yes. Posting a job is free for homeowners.",
      },
    ],
    metaDescription: `Find trusted ${pluralise(lower)} near you. Post a job free and get matched with local tradespeople on The Builder Network.`,
  };
}

/** Merges loaded fields over the fallback so partial content never leaves gaps. */
const merge = <T extends object>(fallback: T, loaded?: Partial<T>): T => {
  const out = { ...fallback };
  for (const [k, v] of Object.entries(loaded ?? {})) {
    if (v != null && v !== "" && !(Array.isArray(v) && !v.length)) {
      (out as Record<string, unknown>)[k] = v;
    }
  }
  return out;
};

export async function getServiceContent(serviceSlug: string) {
  const service = getService(serviceSlug);
  if (!service) return undefined;
  const file = await loadContentFile(serviceSlug);
  return {
    service: merge(fallbackServiceContent(service), file.service),
    trades: Object.fromEntries(
      tradesOfService(serviceSlug).map((t) => [
        t.slug,
        merge(fallbackTradeContent(t), file.trades?.[t.slug]),
      ]),
    ) as Record<string, TradeContent>,
    /** Trade one-liners written in the content file (fallbacks excluded). */
    tradeBlurbs: Object.fromEntries(
      Object.entries(file.trades ?? {}).map(([slug, t]) => [slug, t.description]),
    ) as Record<string, string | undefined>,
  };
}

export async function getTradeContent(tradeSlug: string) {
  const trade = getTrade(tradeSlug);
  if (!trade) return undefined;
  const file = await loadContentFile(trade.serviceSlug);
  return merge(fallbackTradeContent(trade), file.trades?.[tradeSlug]);
}

/** Service page content (file or generated fallback); undefined while loading. */
export const useServiceContent = (serviceSlug?: string) =>
  useQuery({
    queryKey: ["taxonomy-content", "service", serviceSlug],
    queryFn: async () => (await getServiceContent(serviceSlug!)) ?? null,
    enabled: !!getService(serviceSlug),
    staleTime: Infinity,
  }).data ?? undefined;

/** Trade page content (file or generated fallback); undefined while loading. */
export const useTradeContent = (tradeSlug?: string) =>
  useQuery({
    queryKey: ["taxonomy-content", "trade", tradeSlug],
    queryFn: async () => (await getTradeContent(tradeSlug!)) ?? null,
    enabled: !!getTrade(tradeSlug),
    staleTime: Infinity,
  }).data ?? undefined;
