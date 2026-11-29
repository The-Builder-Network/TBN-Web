import { Link } from "react-router-dom";
import { getService, getTrade, serviceUrl, tradeUrl } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

interface TradeServiceLabelProps {
  tradeSlug: string;
  /** compact = one small muted line, for cards and lists */
  variant?: "default" | "compact";
  /** Link the trade and service names to their public pages */
  links?: boolean;
  /** Trade name in the brand red accent (question lists) */
  accent?: boolean;
  className?: string;
}

/** "Kitchen Fitter · Kitchen Specialist" */
const TradeServiceLabel = ({
  tradeSlug,
  variant = "default",
  links = false,
  accent = false,
  className,
}: TradeServiceLabelProps) => {
  const trade = getTrade(tradeSlug);
  const service = getService(trade?.serviceSlug);
  if (!trade || !service) return null;

  const linkClass = "hover:text-primary hover:underline";
  const tradeName = links ? (
    <Link to={tradeUrl(trade)} className={linkClass}>
      {trade.name}
    </Link>
  ) : (
    trade.name
  );
  const serviceName = links ? (
    <Link to={serviceUrl(service.slug)} className={linkClass}>
      {service.name}
    </Link>
  ) : (
    service.name
  );

  return (
    <span
      className={cn(
        "inline-flex min-w-0 flex-wrap items-baseline gap-x-1.5",
        variant === "compact" ? "text-xs text-muted-foreground" : "text-sm",
        className,
      )}
    >
      <span
        className={cn(
          "font-medium",
          accent
            ? "text-highlight-text"
            : variant === "compact"
              ? "text-foreground/80"
              : "text-foreground",
        )}
      >
        {tradeName}
      </span>
      <span aria-hidden className="text-muted-foreground">
        ·
      </span>
      <span className="text-muted-foreground">{serviceName}</span>
    </span>
  );
};

export default TradeServiceLabel;
