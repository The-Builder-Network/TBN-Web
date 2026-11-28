import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import CTASection from "@/components/home/sections/CTASection";
import { PageHero } from "@/components/shared/ContentBlocks";
import ServiceCard from "@/components/taxonomy/ServiceCard";
import {
  serviceCount,
  services,
  tradeCount,
  tradesOfService,
} from "@/lib/taxonomy";

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and");

const Services = () => {
  const [query, setQuery] = useState("");

  // A–Z groups of services whose name, or one of whose trades, matches
  const groups = useMemo(() => {
    const q = norm(query.trim());
    const out = new Map<string, typeof services>();
    for (const s of services) {
      const match =
        !q ||
        norm(s.name).includes(q) ||
        tradesOfService(s.slug).some((t) => norm(t.name).includes(q));
      if (!match) continue;
      const letter = s.name[0].toUpperCase();
      out.set(letter, [...(out.get(letter) ?? []), s]);
    }
    return [...out];
  }, [query]);

  return (
    <>
      <Helmet>
        <title>All Services | The Builder Network</title>
        <meta
          name="description"
          content={`Browse ${serviceCount} services and ${tradeCount} trades on The Builder Network, from plumbers and electricians to architects and groundworkers.`}
        />
      </Helmet>
      <main className="flex-1">
        <PageHero
          eyebrow="Explore our services"
          title="The right expertise for every project"
        >
          <p>
            {serviceCount} services covering {tradeCount} specialist trades,
            from everyday repairs to complete builds. Choose a service to see
            its trades and post your job.
          </p>
        </PageHero>

        <div className="sticky top-16 z-20 border-b bg-background/95 backdrop-blur">
          <div className="container flex flex-col gap-3 py-4 md:flex-row md:items-center">
            <div className="relative md:w-80">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services or trades"
                aria-label="Search services or trades"
                className="h-10 pl-9"
              />
            </div>
            <nav
              aria-label="Jump to letter"
              className="flex flex-wrap gap-1 text-sm"
            >
              {groups.map(([letter]) => (
                <a
                  key={letter}
                  href={`#letter-${letter}`}
                  className="flex h-8 w-8 items-center justify-center rounded-md font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  {letter}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="container py-10 md:py-14">
          {groups.length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">
              No services match “{query}”.
            </p>
          ) : (
            <div className="space-y-12">
              {groups.map(([letter, list]) => (
                <section
                  key={letter}
                  id={`letter-${letter}`}
                  aria-labelledby={`heading-${letter}`}
                  className="scroll-mt-40"
                >
                  <h2
                    id={`heading-${letter}`}
                    className="mb-4 text-2xl font-bold text-foreground"
                  >
                    {letter}
                  </h2>
                  <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {list.map((s) => (
                      <li key={s.slug}>
                        <ServiceCard service={s} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </main>
      <CTASection
        title="Find a professional for your next project"
        description="Post your job for free, choose the trade you need and hear from local professionals."
        ctaText="Post a job"
        to="/post-job"
      />
    </>
  );
};

export default Services;
