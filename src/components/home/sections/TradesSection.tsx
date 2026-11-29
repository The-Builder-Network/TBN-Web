import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ServiceCard from "@/components/taxonomy/ServiceCard";
import { getService, POPULAR_SERVICE_SLUGS } from "@/lib/taxonomy";

// Homepage copy for the six popular services (D29).
const descriptions: Record<string, string> = {
  "builder-and-general-contractor": "Extensions, renovations and building work",
  plumber: "Repairs, installations and leaks",
  electrician: "Installations, rewiring and electrical checks",
  roofer: "Repairs, new roofs and maintenance",
  "painter-and-decorator": "Interior and exterior painting",
  "kitchen-specialist": "Kitchen design, fitting and worktops",
};

const popular = POPULAR_SERVICE_SLUGS.flatMap((slug) => getService(slug) ?? []);

const ViewAllLink = ({ className = "" }: { className?: string }) => (
  <Link
    to="/services"
    className={`inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline ${className}`}
  >
    View all services
    <ArrowRight className="h-4 w-4" aria-hidden />
  </Link>
);

const TradesSection = () => {
  return (
    <section className="bg-background py-16 md:py-24">
      <div className="container">
        <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Popular Home Services
            </h2>
            <p className="mt-3 text-muted-foreground md:text-lg">
              Find skilled professionals for every project, big or small.
            </p>
          </div>
          <ViewAllLink className="hidden sm:inline-flex" />
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {popular.map((service) => (
            <li key={service.slug} className="reveal">
              <ServiceCard
                service={service}
                description={descriptions[service.slug]}
              />
            </li>
          ))}
        </ul>

        <div className="mt-8 text-center sm:hidden">
          <ViewAllLink />
        </div>
      </div>
    </section>
  );
};

export default TradesSection;
