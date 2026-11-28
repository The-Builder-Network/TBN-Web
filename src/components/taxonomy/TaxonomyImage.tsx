import { useState } from "react";
import { serviceIcon } from "@/lib/taxonomy-icons";
import { cn } from "@/lib/utils";

/**
 * Service/trade image. With no image (or a broken one) it renders a
 * brand-tinted panel with the service's icon, never a broken <img>.
 */
const TaxonomyImage = ({
  src,
  alt = "",
  serviceSlug,
  className,
  iconClassName = "h-10 w-10",
  eager = false,
}: {
  src?: string | null;
  alt?: string;
  /** Picks the placeholder icon */
  serviceSlug: string;
  className?: string;
  iconClassName?: string;
  eager?: boolean;
}) => {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!src || failedSrc === src) {
    const Icon = serviceIcon(serviceSlug);
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-primary/15 via-primary/5 to-accent/15 text-primary",
          className,
        )}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        <Icon className={cn("opacity-80", iconClassName)} strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={cn("object-cover", className)}
    />
  );
};

export default TaxonomyImage;
