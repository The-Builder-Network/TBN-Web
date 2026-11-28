import { Link } from "react-router-dom";
import {
  serviceImage,
  serviceUrl,
  tradesOfService,
  type Service,
} from "@/lib/taxonomy";
import TaxonomyImage from "./TaxonomyImage";

/** Vertical service card: image (or icon), name, trade count. */
const ServiceCard = ({
  service,
  description,
}: {
  service: Service;
  description?: string;
}) => {
  const count = tradesOfService(service.slug).length;
  return (
    <Link
      to={serviceUrl(service.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-all hover:border-primary/40 hover:shadow-card-hover motion-safe:hover:-translate-y-0.5"
    >
      <div className="aspect-[8/5] overflow-hidden bg-muted">
        <TaxonomyImage
          src={serviceImage(service.slug)}
          serviceSlug={service.slug}
          className="h-full w-full transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
      </div>
      <div className="flex-1 p-4">
        <h3 className="font-semibold text-foreground transition-colors group-hover:text-primary">
          {service.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {description ?? `${count} trade${count === 1 ? "" : "s"}`}
        </p>
      </div>
    </Link>
  );
};

export default ServiceCard;
