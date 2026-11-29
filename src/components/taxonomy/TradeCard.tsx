import {
  getService,
  tradeImage,
  tradeUrl,
  type Trade,
} from "@/lib/taxonomy";
import CompactCard from "./CompactCard";
import TaxonomyImage from "./TaxonomyImage";

/** Compact trade card: square image, name, and a one-liner (or the service name). */
const TradeCard = ({
  trade,
  description,
  showService = false,
}: {
  trade: Trade;
  description?: string;
  showService?: boolean;
}) => (
  <CompactCard
    to={tradeUrl(trade)}
    title={trade.name}
    subtitle={showService ? getService(trade.serviceSlug)?.name : undefined}
    description={description}
    media={
      <TaxonomyImage
        src={tradeImage(trade.slug)}
        serviceSlug={trade.serviceSlug}
        iconClassName="h-8 w-8"
      />
    }
  />
);

export default TradeCard;
