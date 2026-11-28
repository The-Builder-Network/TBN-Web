import { X } from "lucide-react";
import { getService, getTrade } from "@/lib/taxonomy";

/** Trade slugs grouped by service (A–Z), unknown slugs dropped. */
function groupTradeSlugs(slugs: string[]) {
  const groups = new Map<string, { serviceName: string; trades: { slug: string; name: string }[] }>();
  for (const slug of slugs) {
    const trade = getTrade(slug);
    if (!trade) continue;
    const g = groups.get(trade.serviceSlug) ?? {
      serviceName: getService(trade.serviceSlug)?.name ?? trade.serviceSlug,
      trades: [],
    };
    g.trades.push({ slug, name: trade.name });
    groups.set(trade.serviceSlug, g);
  }
  return [...groups.entries()]
    .map(([serviceSlug, g]) => ({
      serviceSlug,
      ...g,
      trades: g.trades.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.serviceName.localeCompare(b.serviceName));
}

/** Selected trades as removable chips, grouped under their service. */
const SelectedTrades = ({
  slugs,
  onRemove,
  disabled,
}: {
  slugs: string[];
  onRemove: (slug: string) => void;
  disabled?: boolean;
}) => (
  <div className="space-y-4">
    {groupTradeSlugs(slugs).map((g) => (
      <div key={g.serviceSlug}>
        <p className="mb-2 text-sm font-semibold">{g.serviceName}</p>
        <ul className="flex flex-wrap gap-2">
          {g.trades.map((t) => (
            <li
              key={t.slug}
              className="inline-flex items-center gap-1 rounded-full border bg-muted/40 py-1 pl-3 pr-1 text-sm"
            >
              {t.name}
              <button
                type="button"
                onClick={() => onRemove(t.slug)}
                disabled={disabled}
                className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-destructive disabled:opacity-50"
                aria-label={`Remove ${t.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

export default SelectedTrades;
