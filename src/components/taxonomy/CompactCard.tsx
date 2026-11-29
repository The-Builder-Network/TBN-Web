import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/**
 * Compact horizontal card shared by service and trade lists: a square
 * image/icon panel on the left edge, content on the right. The panel works
 * for both the placeholder icon and (later) real square photos.
 */
const CompactCard = ({
  to,
  title,
  subtitle,
  description,
  media,
}: {
  to: string;
  title: string;
  subtitle?: string;
  description?: string;
  media: ReactNode;
}) => (
  <Link
    to={to}
    className="group flex h-full min-h-24 overflow-hidden rounded-xl border bg-card transition-all hover:border-primary/40 hover:shadow-card-hover sm:min-h-28"
  >
    <div className="w-24 shrink-0 overflow-hidden bg-muted sm:w-28 [&>*]:h-full [&>*]:w-full [&>*]:transition-transform [&>*]:duration-500 motion-safe:[&>*]:group-hover:scale-105">
      {media}
    </div>
    <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3">
      <h3 className="font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
        {title}
      </h3>
      {subtitle && (
        <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      )}
      {description && (
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  </Link>
);

export default CompactCard;
