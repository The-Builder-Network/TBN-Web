import { useEffect, useMemo, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import JobTradeSelector from "@/components/post-job/JobTradeSelector";
import JobFunnel from "@/components/post-job/JobFunnel";
import { loadTradeEntry } from "@/helpers/QuestionTreeHelper";
import { article, getService, getTrade, legacyService, legacyTrade } from "@/lib/taxonomy";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

const PostJob = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isTradesperson } = useAuth();
  // ?invite=<username>: "Request a quote" from a tradesperson's profile.
  const invite = searchParams.get("invite") ?? undefined;
  const initialPostcode = (searchParams.get("postcode") ?? "").toUpperCase();

  // ?trade= (v2 or legacy v1 slug) → the trade; ?service= (v2 or v1) → filter step 1.
  const tradeParam = searchParams.get("trade");
  const trade = getTrade(tradeParam) ?? legacyTrade(tradeParam);
  const serviceParam = searchParams.get("service");
  const service = getService(serviceParam) ?? legacyService(serviceParam);

  const rootNode = useMemo(
    () => (trade ? loadTradeEntry(trade.serviceSlug, trade.slug) : undefined),
    [trade],
  );

  // Block tradesperson from accessing this page
  useEffect(() => {
    if (isTradesperson) {
      toast({
        title: "Tradesperson account",
        description:
          "Tradesperson accounts cannot post jobs. Please sign in as a homeowner.",
        variant: "destructive",
      });
      navigate("/", { replace: true });
    }
  }, [isTradesperson, navigate]);

  /** Sets (or clears) the trade in the URL, keeping postcode and invite. */
  const setTrade = useCallback(
    (slug: string | null) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete("service");
        if (slug) next.set("trade", slug);
        else next.delete("trade");
        return next;
      });
    },
    [setSearchParams],
  );

  // Normalise legacy/unknown trade slugs in the URL.
  useEffect(() => {
    if (tradeParam && tradeParam !== (rootNode ? trade?.slug : undefined)) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trade && rootNode) next.set("trade", trade.slug);
          else next.delete("trade");
          return next;
        },
        { replace: true },
      );
    }
  }, [tradeParam, trade, rootNode, setSearchParams]);

  // Don't render the page content for tradespersons — prevents flash before redirect
  if (isTradesperson) return null;

  return (
    <main className="flex-1 container py-10">
      <Helmet>
        <title>
          {trade ? `Post ${article(trade.name)} ${trade.name} job` : "Post a Job"} | The Builder Network
        </title>
        <meta
          name="description"
          content="Describe your job and get matched with verified tradespeople near you. Free to post."
        />
      </Helmet>
      <div className="w-full max-w-2xl mx-auto px-4">
        {invite && (
          <p className="mb-6 rounded-md border bg-muted/40 p-3 text-sm">
            We'll send this job to the tradesperson you're requesting a quote from, as well as other
            trusted tradespeople nearby.
          </p>
        )}
        {trade && rootNode ? (
          <JobFunnel
            key={trade.slug}
            rootNode={rootNode}
            tradeSlug={trade.slug}
            initialPostcode={initialPostcode}
            inviteUsername={invite}
            onChangeTrade={() => setTrade(null)}
          />
        ) : (
          <JobTradeSelector
            key={service?.slug ?? ""}
            serviceSlug={service?.slug}
            onSelect={setTrade}
          />
        )}
      </div>
    </main>
  );
};

export default PostJob;
