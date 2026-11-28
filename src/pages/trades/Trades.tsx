import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CTASection from "@/components/home/sections/CTASection";
import { PageHero } from "@/components/shared/ContentBlocks";
import JobServiceCombobox from "@/components/shared/JobServiceCombobox";
import TradeCard from "@/components/taxonomy/TradeCard";
import {
  getService,
  searchTrades,
  serviceUrl,
  tradeCount,
} from "@/lib/taxonomy";

const PER_PAGE = 48;

const Trades = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const service = getService(params.get("service"));
  const page = Math.max(1, Number(params.get("page")) || 1);

  const results = useMemo(
    () =>
      searchTrades(q, { serviceSlug: service?.slug })
        .flatMap((g) => g.trades)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [q, service],
  );
  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = results.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  // Filters reset paging; empty values are dropped from the URL
  const update = (next: Record<string, string>) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(next)) {
          if (v) p.set(k, v);
          else p.delete(k);
        }
        if (!("page" in next)) p.delete("page");
        return p;
      },
      { replace: true },
    );

  const goTo = (n: number) => {
    update({ page: n > 1 ? String(n) : "" });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <Helmet>
        <title>Browse Trades | The Builder Network</title>
        <meta
          name="description"
          content={`Browse ${tradeCount} trades on The Builder Network and find skilled tradespeople near you.`}
        />
      </Helmet>
      <main className="flex-1">
        <PageHero
          eyebrow="Find skilled tradespeople across the UK"
          title="Explore professionals by trade"
        >
          <p>
            {tradeCount} trades, from boiler installers to structural
            engineers. Search for the work you need, or filter by service.
          </p>
        </PageHero>

        <div className="container py-10 md:py-14">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative md:w-80">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search trades"
                aria-label="Search trades"
                className="h-10 pl-9"
              />
            </div>
            <div className="md:w-72">
              <JobServiceCombobox
                value={service?.slug ?? ""}
                onChange={(slug) => update({ service: slug })}
                placeholder="All services"
                triggerClassName="h-10 text-sm font-normal"
                showAllOption
              />
            </div>
            <p className="text-sm text-muted-foreground md:ml-auto" aria-live="polite">
              {results.length} trade{results.length === 1 ? "" : "s"}
              {service && (
                <>
                  {" "}in{" "}
                  <Link to={serviceUrl(service.slug)} className="font-medium text-primary hover:underline">
                    {service.name}
                  </Link>
                </>
              )}
            </p>
          </div>

          {shown.length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">
              No trades match your search.
            </p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {shown.map((t) => (
                <li key={t.slug}>
                  <TradeCard trade={t} showService={!service} />
                </li>
              ))}
            </ul>
          )}

          {pages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-10 flex items-center justify-center gap-4"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={current <= 1}
                onClick={() => goTo(current - 1)}
              >
                <ChevronLeft aria-hidden />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {current} of {pages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={current >= pages}
                onClick={() => goTo(current + 1)}
              >
                Next
                <ChevronRight aria-hidden />
              </Button>
            </nav>
          )}
        </div>
      </main>
      <CTASection
        title="Ready to find the right trade?"
        description="Describe what you need and hear from relevant professionals in your area."
        ctaText="Search tradespeople"
        to="/search"
      />
    </>
  );
};

export default Trades;
