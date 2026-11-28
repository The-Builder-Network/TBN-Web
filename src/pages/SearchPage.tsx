import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Search,
  MapPin,
  Star,
  X,
  SlidersHorizontal,
  CheckCircle,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  useSearchTradespeople,
  type TradeWithService,
} from "@/api/search";
import JobServiceCombobox from "@/components/shared/JobServiceCombobox";
import TradeCombobox from "@/components/taxonomy/TradeCombobox";
import {
  getService,
  getTrade,
  legacyService,
  legacyTrade,
  pluralise,
} from "@/lib/taxonomy";

/** A result's trades grouped by service, the filtered trade's group first. */
function groupTrades(trades: TradeWithService[], activeTrade: string) {
  const groups = new Map<
    string,
    { serviceName: string; trades: TradeWithService[] }
  >();
  for (const t of trades) {
    const g = groups.get(t.serviceSlug) ?? {
      serviceName: t.serviceName,
      trades: [],
    };
    g.trades.push(t);
    groups.set(t.serviceSlug, g);
  }
  const hasActive = (g: { trades: TradeWithService[] }) =>
    Number(g.trades.some((t) => t.slug === activeTrade));
  return [...groups.values()].sort((a, b) => hasActive(b) - hasActive(a));
}

// ── Card skeleton ─────────────────────────────────────────────

const CardSkeleton = () => (
  <div className="border rounded-xl p-5 flex flex-col gap-3 animate-pulse">
    <div className="flex items-start gap-3">
      <div className="h-14 w-14 rounded-xl bg-muted shrink-0" />
      <div className="flex-1 space-y-2 pt-1">
        <div className="h-4 bg-muted rounded w-32" />
        <div className="h-3 bg-muted rounded w-24" />
        <div className="h-3 bg-muted rounded w-16" />
      </div>
    </div>
    <div className="h-3 bg-muted rounded w-28" />
    <div className="flex gap-2">
      <div className="h-5 bg-muted rounded-full w-20" />
      <div className="h-5 bg-muted rounded-full w-16" />
    </div>
  </div>
);

// ── Page ──────────────────────────────────────────────────────

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // The URL holds the applied filters; local state holds unsaved edits.
  const urlTrade =
    getTrade(searchParams.get("trade")) ?? legacyTrade(searchParams.get("trade"));
  const active = {
    q: searchParams.get("q") ?? "",
    trade: urlTrade?.slug ?? "",
    // a trade implies its service
    service:
      urlTrade?.serviceSlug ??
      (getService(searchParams.get("service")) ??
        legacyService(searchParams.get("service")))?.slug ??
      "",
    postcode: searchParams.get("postcode") ?? "",
    guarantee: searchParams.get("guarantee") === "1",
  };

  const [query, setQuery] = useState(active.q);
  const [serviceSlug, setServiceSlug] = useState(active.service);
  const [tradeSlug, setTradeSlug] = useState(active.trade);
  const [postcode, setPostcode] = useState(active.postcode);
  const [guaranteeOnly, setGuaranteeOnly] = useState(active.guarantee);

  const apiParams = {
    q: active.q || undefined,
    service: active.service || undefined,
    trade: active.trade || undefined,
    postcode: active.postcode || undefined,
    guarantee: active.guarantee || undefined,
  };
  const { data, isLoading, isFetching } = useSearchTradespeople(apiParams);

  const hasActiveFilters = !!(
    active.q ||
    active.service ||
    active.postcode ||
    active.guarantee
  );

  // Service → trade cascade: changing service drops a trade from another one
  const changeService = (slug: string) => {
    setServiceSlug(slug);
    if (getTrade(tradeSlug)?.serviceSlug !== slug) setTradeSlug("");
  };
  const changeTrade = (slug: string) => {
    setTradeSlug(slug);
    const trade = getTrade(slug);
    if (trade) setServiceSlug(trade.serviceSlug);
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (serviceSlug) params.set("service", serviceSlug);
    if (tradeSlug) params.set("trade", tradeSlug);
    if (postcode) params.set("postcode", postcode);
    if (guaranteeOnly) params.set("guarantee", "1");
    setSearchParams(params, { replace: true });
  };

  const handleClear = () => {
    setQuery("");
    setServiceSlug("");
    setTradeSlug("");
    setPostcode("");
    setGuaranteeOnly(false);
    setSearchParams({}, { replace: true });
  };

  const results = data?.data ?? [];
  const total = data?.meta.total ?? results.length;
  const showSkeleton = isLoading || isFetching;
  const heading = urlTrade
    ? `Find ${pluralise(urlTrade.name)}`
    : active.service
      ? `Find ${getService(active.service)?.name} professionals`
      : "Find Tradespeople";

  return (
    <>
      <Helmet>
        <title>{heading} | The Builder Network</title>
        <meta
          name="description"
          content="Search verified tradespeople near you. Filter by service, trade and postcode."
        />
      </Helmet>

      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-1">{heading}</h1>
        <p className="text-muted-foreground mb-8">
          Browse verified tradespeople near you.
        </p>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* ── Sidebar ─────────────────────────────────────── */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="border rounded-xl p-5 space-y-5 lg:sticky lg:top-24">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    onClick={handleClear}
                    className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    <X className="h-3 w-3" />
                    Clear all
                  </button>
                )}
              </div>

              <Separator />

              {/* Service → Trade (cascading) */}
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Service
                </Label>
                <JobServiceCombobox
                  value={serviceSlug}
                  onChange={changeService}
                  placeholder="All services"
                  triggerClassName="h-9 text-sm font-normal"
                  showAllOption
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="search-trade"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
                >
                  Trade
                </Label>
                <TradeCombobox
                  id="search-trade"
                  value={tradeSlug}
                  onChange={changeTrade}
                  serviceSlug={serviceSlug || undefined}
                  placeholder="All trades"
                  clearLabel="All trades"
                  triggerClassName="h-9 text-sm"
                />
              </div>

              {/* Postcode */}
              <div className="space-y-2">
                <Label
                  htmlFor="search-postcode"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
                >
                  Postcode
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    id="search-postcode"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                    placeholder="e.g. SW1A 1AA"
                    className="pl-8 h-9 text-sm"
                    maxLength={8}
                  />
                </div>
              </div>

              {/* Name / text search */}
              <div className="space-y-2">
                <Label
                  htmlFor="search-query"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
                >
                  Name or business
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    id="search-query"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                    placeholder="Search..."
                    className="pl-8 h-9 text-sm"
                  />
                </div>
              </div>

              <Separator />

              {/* Guarantee */}
              <div className="flex items-start gap-3">
                <Checkbox
                  id="guarantee"
                  checked={guaranteeOnly}
                  onCheckedChange={(v) => setGuaranteeOnly(!!v)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="guarantee"
                  className="text-sm cursor-pointer leading-snug"
                >
                  <span className="font-medium">Guarantee offered</span>
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    Only show tradespeople who offer a workmanship guarantee
                  </span>
                </Label>
              </div>

              <Button onClick={applyFilters} className="w-full h-9 text-sm">
                Apply filters
              </Button>
            </div>
          </aside>

          {/* ── Results ─────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Result count */}
            <p className="text-sm text-muted-foreground mb-4" aria-live="polite">
              {showSkeleton ? (
                <span className="inline-block h-4 w-32 bg-muted rounded animate-pulse" />
              ) : (
                <>
                  {total} tradesperson{total !== 1 ? "s" : ""}
                  {hasActiveFilters ? " matching your filters" : " available"}
                </>
              )}
            </p>

            {/* Cards grid */}
            {showSkeleton ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Search className="h-12 w-12 text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">
                  No tradespeople found
                </h2>
                <p className="text-muted-foreground mb-6">
                  Try adjusting your filters or broadening your search.
                </p>
                <Button variant="outline" onClick={handleClear}>
                  Clear filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {results.map((tp) => (
                  <Link
                    key={tp.userId}
                    to={`/tradesperson/${tp.username}`}
                    className="group border rounded-xl p-5 hover:border-primary/60 hover:shadow-md transition-all flex flex-col gap-3 bg-card"
                  >
                    {/* Header */}
                    <div className="flex items-start gap-3">
                      <div className="relative shrink-0">
                        <Avatar className="h-14 w-14 rounded-xl">
                          <AvatarImage
                            src={tp.avatarUrl ?? undefined}
                            className="object-cover"
                          />
                          <AvatarFallback className="rounded-xl text-base font-bold">
                            {tp.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        {tp.verified && (
                          <div className="absolute -bottom-1.5 -right-1.5 bg-accent text-accent-foreground rounded-full p-0.5 shadow">
                            <CheckCircle className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-base leading-tight truncate group-hover:text-primary transition-colors">
                          {tp.name}
                        </p>
                        {tp.username && (
                          <p className="text-xs text-muted-foreground truncate">
                            @{tp.username}
                          </p>
                        )}
                        {tp.companyName && (
                          <p className="text-sm text-muted-foreground truncate mt-0.5">
                            {tp.companyName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Rating + location row */}
                    <div className="flex items-center gap-3 flex-wrap text-sm">
                      {tp.reviewCount > 0 ? (
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-star text-star" />
                          <span className="font-semibold">
                            {tp.avgRating.toFixed(1)}
                          </span>
                          <span className="text-muted-foreground text-xs">
                            ({tp.reviewCount})
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          No reviews yet
                        </span>
                      )}
                      {tp.postcode && (
                        <div className="flex items-center gap-1 text-muted-foreground text-xs">
                          <MapPin className="h-3 w-3" />
                          {tp.postcode}
                        </div>
                      )}
                    </div>

                    {/* Guarantee badge */}
                    {tp.guarantee && (
                      <div className="flex items-center gap-1.5 text-xs font-medium text-accent">
                        <Shield className="h-3.5 w-3.5" />
                        Workmanship guarantee
                      </div>
                    )}

                    {/* Trades, grouped by service */}
                    {tp.trades && tp.trades.length > 0 && (
                      <div className="mt-auto space-y-2">
                        {groupTrades(tp.trades, active.trade)
                          .slice(0, 2)
                          .map((g) => (
                            <div key={g.serviceName}>
                              <p className="text-xs text-muted-foreground">
                                {g.serviceName}
                              </p>
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {g.trades.slice(0, 3).map((t) => (
                                  <Badge
                                    key={t.slug}
                                    variant={
                                      t.slug === active.trade
                                        ? "default"
                                        : "secondary"
                                    }
                                    className="text-xs font-medium"
                                  >
                                    {t.name}
                                  </Badge>
                                ))}
                                {g.trades.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{g.trades.length - 3}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        {new Set(tp.trades.map((t) => t.serviceSlug)).size >
                          2 && (
                          <p className="text-xs text-muted-foreground">
                            + more services
                          </p>
                        )}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchPage;
