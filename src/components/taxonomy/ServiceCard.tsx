import {
  serviceImage,
  serviceUrl,
  tradesOfService,
  type Service,
} from "@/lib/taxonomy";
import CompactCard from "./CompactCard";
import TaxonomyImage from "./TaxonomyImage";

/** Compact service card: square image (or icon), name, one-liner or trade count. */
const ServiceCard = ({
  service,
  description,
}: {
  service: Service;
  description?: string;
}) => {
  const count = tradesOfService(service.slug).length;
  return (
    <CompactCard
      to={serviceUrl(service.slug)}
      title={service.name}
      description={description ?? `${count} trade${count === 1 ? "" : "s"}`}
      media={
        <TaxonomyImage
          src={serviceImage(service.slug)}
          serviceSlug={service.slug}
          iconClassName="h-8 w-8"
        />
      }
    />
  );
};

export default ServiceCard;
