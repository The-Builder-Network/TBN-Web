import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import type { TradeWithService } from "@/api/search";
import { tradeUrl } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

interface TradeChipsProps {
  trades: TradeWithService[];
  /** Group under service headings (trades arrive sorted by service then trade) */
  grouped?: boolean;
  /** Link each chip to its trade page */
  links?: boolean;
  /** Trade slug to emphasise, e.g. the job's trade */
  highlight?: string;
  className?: string;
}

/** A tradesperson's trades as chips, optionally grouped by service. */
const TradeChips = ({ trades, grouped, links, highlight, className }: TradeChipsProps) => {
  const chip = (t: TradeWithService) => {
    const badge = (
      <Badge
        variant={t.slug === highlight ? "default" : "secondary"}
        className={cn("text-xs font-medium", links && "hover:bg-primary/15")}
      >
        {t.name}
      </Badge>
    );
    return links ? (
      <Link key={t.slug} to={tradeUrl(t)} className="rounded-full">
        {badge}
      </Link>
    ) : (
      <span key={t.slug}>{badge}</span>
    );
  };

  if (!grouped) {
    return <div className={cn("flex flex-wrap gap-1.5", className)}>{trades.map(chip)}</div>;
  }

  const groups = new Map<string, TradeWithService[]>();
  for (const t of trades) groups.set(t.serviceName, [...(groups.get(t.serviceName) ?? []), t]);
  return (
    <div className={cn("space-y-3", className)}>
      {[...groups].map(([serviceName, list]) => (
        <div key={serviceName}>
          <p className="text-sm text-muted-foreground">{serviceName}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">{list.map(chip)}</div>
        </div>
      ))}
    </div>
  );
};

export default TradeChips;
