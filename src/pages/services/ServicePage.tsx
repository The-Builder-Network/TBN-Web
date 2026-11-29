import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { BadgeCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import PageBreadcrumb from "@/components/shared/Breadcrumb";
import { Section } from "@/components/shared/ContentBlocks";
import TaxonomyImage from "@/components/taxonomy/TaxonomyImage";
import TradeCard from "@/components/taxonomy/TradeCard";
import TradeCombobox from "@/components/taxonomy/TradeCombobox";
import { cn } from "@/lib/utils";
import ServiceCard from "@/components/taxonomy/ServiceCard";
import NotFound from "@/pages/NotFound";
import {
  article,
  getService,
  legacyService,
  POPULAR_SERVICE_SLUGS,
  serviceImage,
  services,
  serviceUrl,
  tradesOfService,
  useServiceContent,
  type Service,
} from "@/lib/taxonomy";

// ponytail: "related" = services sharing a distinctive name word, padded with
// popular services. Replace with curated links if the content files add them.
const GENERIC = new Set(["and", "specialist", "services", "service", "contractor", "engineer", "works", "&"]);
const words = (s: Service) =>
  s.name.toLowerCase().split(/[\s,&]+/).filter((w) => w.length > 2 && !GENERIC.has(w));

function relatedServices(service: Service, n = 4): Service[] {
  const mine = new Set(words(service));
  const sharing = services.filter(
    (s) => s.slug !== service.slug && words(s).some((w) => mine.has(w)),
  );
  const popular = POPULAR_SERVICE_SLUGS.flatMap((slug) => getService(slug) ?? []);
  const seen = new Set<string>([service.slug]);
  return [...sharing, ...popular]
    .filter((s) => !seen.has(s.slug) && seen.add(s.slug))
    .slice(0, n);
}

const ServicePage = () => {
  const { serviceSlug } = useParams<{ serviceSlug: string }>();
  const navigate = useNavigate();
  const [tradeSlug, setTradeSlug] = useState("");
  const service = getService(serviceSlug);
  const content = useServiceContent(service?.slug);

  if (!service) {
    // v1 URL → its v2 service
    const moved = legacyService(serviceSlug);
    return moved ? <Navigate to={serviceUrl(moved.slug)} replace /> : <NotFound />;
  }

  const serviceTrades = tradesOfService(service.slug);
  const lower = service.name.toLowerCase();
  const title = `${service.name} near you | The Builder Network`;
  const description =
    content?.service.metaDescription ??
    `Find trusted ${lower} professionals near you. Post a job free on The Builder Network.`;

  const postJob = () =>
    navigate(
      tradeSlug
        ? `/post-job?trade=${encodeURIComponent(tradeSlug)}`
        : "/post-job",
    );

  const picker = (onBlue = false) => (
    <div className="flex max-w-xl flex-col gap-2 sm:flex-row">
      <div className="min-w-0 flex-1">
        <TradeCombobox
          value={tradeSlug}
          onChange={setTradeSlug}
          serviceSlug={service.slug}
          placeholder="Choose a trade"
          aria-label={`Choose ${article(service.name)} ${lower} trade`}
          triggerClassName="h-12 text-base text-foreground"
        />
      </div>
      <Button
        size="lg"
        className={cn(
          "h-12",
          onBlue && "bg-white text-primary hover:bg-white/90 disabled:opacity-70",
        )}
        onClick={postJob}
        disabled={!tradeSlug}
      >
        Post a job
      </Button>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
      </Helmet>
      <main className="flex-1">
        <PageBreadcrumb
          items={[
            { label: "Services", href: "/services" },
            { label: service.name },
          ]}
        />

        {/* Hero */}
        <div className="bg-primary/5">
          <div className="container py-12 md:py-16">
            <div className="grid items-center gap-8 md:grid-cols-5 lg:gap-12">
              <div className="md:col-span-3">
                <p className="mb-2 text-sm font-medium uppercase tracking-wide text-primary">
                  Service
                </p>
                <h1 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
                  {service.name}
                </h1>
                <p className="mb-8 text-lg leading-relaxed text-muted-foreground">
                  {content?.service.intro}
                </p>
                <p className="mb-3 font-medium text-foreground">
                  Which trade do you need?
                </p>
                {picker()}
              </div>
              {/* Icon placeholders add nothing on phones; real photos show everywhere */}
              <div
                className={`order-first md:order-last md:col-span-2 ${serviceImage(service.slug) ? "" : "hidden md:block"}`}
              >
                <TaxonomyImage
                  src={serviceImage(service.slug)}
                  alt={service.name}
                  serviceSlug={service.slug}
                  iconClassName="h-20 w-20 md:h-24 md:w-24"
                  eager
                  className="aspect-[21/9] w-full overflow-hidden rounded-lg shadow-lg md:aspect-[4/3]"
                />
              </div>
            </div>
          </div>
        </div>

        {content && (
          <Section title={`${service.name}: what the work involves`}>
            <p className="max-w-3xl leading-relaxed text-muted-foreground">
              {content.service.whatTheyDo}
            </p>
          </Section>
        )}

        <Section title={`${service.name} trades`} tinted>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {serviceTrades.map((t) => (
              <li key={t.slug}>
                <TradeCard
                  trade={t}
                  description={content?.tradeBlurbs[t.slug]}
                />
              </li>
            ))}
          </ul>
        </Section>

        {content &&
          (content.service.typicalJobs.length > 0 ||
            content.service.costFactors.length > 0) && (
            <Section>
              <div className="grid gap-10 md:grid-cols-2">
                {content.service.typicalJobs.length > 0 && (
                  <div>
                    <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">
                      Typical jobs
                    </h2>
                    <BulletList items={content.service.typicalJobs} />
                  </div>
                )}
                {content.service.costFactors.length > 0 && (
                  <div>
                    <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">
                      What affects the cost
                    </h2>
                    <BulletList items={content.service.costFactors} />
                  </div>
                )}
              </div>
            </Section>
          )}

        {content && content.service.accreditations.length > 0 && (
          <Section title="Accreditations to look for" tinted>
            <ul className="grid gap-4 sm:grid-cols-2">
              {content.service.accreditations.map((a) => (
                <li key={a.name} className="flex gap-3 rounded-xl border bg-card p-5">
                  <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <h3 className="font-semibold text-foreground">{a.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {a.note}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {content && content.service.faqs.length > 0 && (
          <Section title={`${service.name}: frequently asked questions`}>
            <Accordion type="single" collapsible className="max-w-3xl space-y-3">
              {content.service.faqs.map((faq, i) => (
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

        <Section title="Related services" tinted>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {relatedServices(service).map((s) => (
              <li key={s.slug}>
                <ServiceCard service={s} />
              </li>
            ))}
          </ul>
        </Section>
        <section className="bg-primary py-14 text-primary-foreground md:py-20">
          <div className="container">
            <h2 className="mb-3 text-3xl font-bold md:text-4xl">
              Post your {service.name} job
            </h2>
            <p className="mb-6 text-primary-foreground/85">
              Pick the trade that fits your job. Posting is free.
            </p>
            {picker(true)}
          </div>
        </section>
      </main>
    </>
  );
};

const BulletList = ({ items }: { items: string[] }) => (
  <ul className="space-y-3">
    {items.map((item) => (
      <li key={item} className="flex gap-3 text-foreground">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export default ServicePage;
