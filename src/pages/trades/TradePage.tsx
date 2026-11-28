import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import PostcodeInput from "@/components/shared/PostcodeInput";
import PageBreadcrumb from "@/components/shared/Breadcrumb";
import { Section } from "@/components/shared/ContentBlocks";
import TaxonomyImage from "@/components/taxonomy/TaxonomyImage";
import TradeCard from "@/components/taxonomy/TradeCard";
import NotFound from "@/pages/NotFound";
import {
  article,
  getService,
  getTrade,
  legacyTrade,
  pluralise,
  serviceUrl,
  tradeImage,
  tradesOfService,
  tradeUrl,
  useTradeContent,
} from "@/lib/taxonomy";

const TradePage = () => {
  const { serviceSlug, tradeSlug } = useParams<{
    serviceSlug: string;
    tradeSlug: string;
  }>();
  const navigate = useNavigate();
  const [postcode, setPostcode] = useState("");
  const [postcodeValid, setPostcodeValid] = useState(false);
  const trade = getTrade(tradeSlug);
  const content = useTradeContent(trade?.slug);

  // Unknown trade: a v1 URL redirects to its v2 trade, anything else is a 404
  if (!trade) {
    const moved = legacyTrade(tradeSlug);
    return moved ? <Navigate to={tradeUrl(moved)} replace /> : <NotFound />;
  }
  // Right trade, wrong service segment → canonical URL
  if (trade.serviceSlug !== serviceSlug) {
    return <Navigate to={tradeUrl(trade)} replace />;
  }

  const service = getService(trade.serviceSlug)!;
  const plural = pluralise(trade.name);
  const others = tradesOfService(service.slug).filter((t) => t.slug !== trade.slug);
  const title = `${plural} near you | The Builder Network`;
  const description =
    content?.metaDescription ??
    `Find trusted ${plural.toLowerCase()} near you. Post a job free on The Builder Network.`;

  const withPostcode = (params: URLSearchParams) => {
    if (postcodeValid && postcode) params.set("postcode", postcode.trim());
    return params.toString();
  };
  const postJob = () =>
    navigate(`/post-job?${withPostcode(new URLSearchParams({ trade: trade.slug }))}`);
  const findTrades = () =>
    navigate(`/search?${withPostcode(new URLSearchParams({ trade: trade.slug }))}`);
  // Typed but not (yet) valid postcode: let PostcodeInput's message show first
  const blocked = !!postcode.trim() && !postcodeValid;

  return (
    <main className="flex-1">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
      </Helmet>
      <PageBreadcrumb
        items={[
          { label: "Services", href: "/services" },
          { label: service.name, href: serviceUrl(service.slug) },
          { label: trade.name },
        ]}
      />

      {/* Hero */}
      <div className="bg-primary/5">
        <div className="container py-12 md:py-16">
          <div className="grid items-center gap-8 md:grid-cols-5 lg:gap-12">
            <div className="md:col-span-3">
              <Link
                to={serviceUrl(service.slug)}
                className="mb-2 inline-block text-sm font-medium uppercase tracking-wide text-primary hover:underline"
              >
                {service.name}
              </Link>
              <h1 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
                {content?.title ?? trade.name}
              </h1>
              <p className="mb-8 text-lg leading-relaxed text-muted-foreground">
                {content?.description}
              </p>

              <form
                className="max-w-md space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!blocked) postJob();
                }}
              >
                <p id="trade-postcode" className="font-medium text-foreground">
                  Your postcode
                </p>
                <div role="group" aria-labelledby="trade-postcode">
                  <PostcodeInput
                    value={postcode}
                    onChange={setPostcode}
                    onValidationChange={setPostcodeValid}
                    className="h-12"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button type="submit" size="lg" className="flex-1" disabled={blocked}>
                    Post {article(trade.name)} {trade.name} job
                  </Button>
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    className="flex-1"
                    disabled={blocked}
                    onClick={findTrades}
                  >
                    <Search aria-hidden />
                    Find {plural} near you
                  </Button>
                </div>
              </form>
            </div>
            {/* Icon placeholders add nothing on phones; real photos show everywhere */}
            <div
              className={`order-first md:order-last md:col-span-2 ${tradeImage(trade.slug) ? "" : "hidden md:block"}`}
            >
              <TaxonomyImage
                src={tradeImage(trade.slug)}
                alt={trade.name}
                serviceSlug={service.slug}
                iconClassName="h-20 w-20 md:h-24 md:w-24"
                eager
                className="aspect-[21/9] w-full overflow-hidden rounded-lg shadow-lg md:aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </div>

      {content && content.details.length > 0 && (
        <Section>
          <div className="max-w-3xl space-y-10">
            {content.details.map((d) => (
              <div key={d.sectionTitle}>
                <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground">
                  {d.sectionTitle}
                </h2>
                <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                  {d.sectionText}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {content && content.faqs.length > 0 && (
        <Section title={`${trade.name}: frequently asked questions`} tinted>
          <Accordion type="single" collapsible className="max-w-3xl space-y-3">
            {content.faqs.map((faq, i) => (
              <AccordionItem
                key={faq.question}
                value={`faq-${i}`}
                className="rounded-lg border bg-background px-6"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      )}

      {others.length > 0 && (
        <Section title={`Other ${service.name} trades`}>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {others.map((t) => (
              <li key={t.slug}>
                <TradeCard trade={t} />
              </li>
            ))}
          </ul>
          <Link
            to={serviceUrl(service.slug)}
            className="mt-6 inline-block text-sm font-semibold text-primary hover:underline"
          >
            About {service.name}
          </Link>
        </Section>
      )}
    </main>
  );
};

export default TradePage;
