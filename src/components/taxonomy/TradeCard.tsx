import { Link } from "react-router-dom";
import {
  getService,
  tradeImage,
  tradeUrl,
  type Trade,
} from "@/lib/taxonomy";
import TaxonomyImage from "./TaxonomyImage";

/** Horizontal trade card: image, name, and a one-liner (or the service name). */
const TradeCard = ({
  trade,
  description,
  showService = false,
}: {
  trade: Trade;
  description?: string;
  showService?: boolean;
}) => (
  <Link
    to={tradeUrl(trade)}
    className="group flex h-full min-h-24 overflow-hidden rounded-xl border bg-card transition-all hover:border-primary/40 hover:shadow-card-hover"
  >
    <div className="w-24 shrink-0 overflow-hidden bg-muted sm:w-28">
      <TaxonomyImage
        src={tradeImage(trade.slug)}
        serviceSlug={trade.serviceSlug}
        iconClassName="h-8 w-8"
        className="h-full w-full transition-transform duration-500 motion-safe:group-hover:scale-105"
      />
    </div>
    <div className="flex min-w-0 flex-1 flex-col justify-center p-4">
      <h3 className="font-semibold text-foreground transition-colors group-hover:text-primary">
        {trade.name}
      </h3>
      {showService && (
        <p className="mt-0.5 text-xs text-muted-foreground">
          {getService(trade.serviceSlug)?.name}
        </p>
      )}
      {description && (
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  </Link>
);

export default TradeCard;
