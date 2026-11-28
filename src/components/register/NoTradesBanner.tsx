import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { useMyProfile } from "@/api/users";

/** Prompts tradespeople with no trades (e.g. after the v2 taxonomy move) to pick some. */
const NoTradesBanner = () => {
  const { data: profile } = useMyProfile();
  if (!profile || profile.trades.length > 0) return null;
  return (
    <div className="mb-6 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <span className="font-semibold">Choose your trades to start getting leads.</span>{" "}
        We now match jobs by trade, and your profile doesn't have any yet.{" "}
        <Link to="/tradesperson/profile?tab=trades" className="font-semibold underline">
          Pick your trades
        </Link>
      </p>
    </div>
  );
};

export default NoTradesBanner;
