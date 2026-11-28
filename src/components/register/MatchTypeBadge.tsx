import { Badge } from "@/components/ui/badge";
import type { LeadMatchType } from "@/api/types";

/** "Your trade" when the job's trade is on the profile; "Related" for same-service matches. */
const MatchTypeBadge = ({ matchType }: { matchType?: LeadMatchType }) =>
  matchType === "SERVICE" ? (
    <Badge
      variant="outline"
      className="whitespace-nowrap border-amber-300 bg-amber-50 text-amber-800"
      title="A job in one of your services, for a trade you haven't listed"
    >
      Related
    </Badge>
  ) : matchType === "TRADE" ? (
    <Badge
      variant="outline"
      className="whitespace-nowrap border-green-300 bg-green-50 text-green-800"
      title="A job for one of your trades"
    >
      Your trade
    </Badge>
  ) : null;

export default MatchTypeBadge;
