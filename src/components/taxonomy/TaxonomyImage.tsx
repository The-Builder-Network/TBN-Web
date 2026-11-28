import { useState } from "react";
import { Hammer } from "lucide-react";
import type { TaxonomyImage as Img } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

/** Unsplash width param so cards don't pull the 1200px hero size. */
const sized = (url: string, w: number) =>
  url.includes("images.unsplash.com")
    ? url.replace(/([?&])w=\d+/, `$1w=${w}`)
    : url;

/**
 * Service/trade image. Missing or broken images render a neutral
 * placeholder tile instead of a broken <img>.
 */
const TaxonomyImage = ({
  image,
  width = 800,
  className,
  eager = false,
}: {
  image?: Img | { url: string; alt: string };
  width?: number;
  className?: string;
  eager?: boolean;
}) => {
  const [failedUrl, setFailedUrl] = useState<string>();

  if (!image?.url || failedUrl === image.url) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-primary/10 to-muted text-primary/40",
          className,
        )}
        aria-hidden
      >
        <Hammer className="h-1/4 max-h-12 w-1/4 max-w-12" />
      </div>
    );
  }

  return (
    <img
      src={sized(image.url, width)}
      alt={image.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailedUrl(image.url)}
      className={cn("object-cover", className)}
    />
  );
};

export default TaxonomyImage;
