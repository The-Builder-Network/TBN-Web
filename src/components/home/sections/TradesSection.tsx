import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ServiceCard from "@/components/taxonomy/ServiceCard";
import { getService, POPULAR_SERVICE_SLUGS, serviceImage } from "@/lib/taxonomy";

const IMG = "/images/new-images/";

// Homepage copy for the six popular services (D29). Local images are only a
// fallback until images.json has an Unsplash photo for the service.
const copy: Record<string, { description: string; image?: string }> = {
  "builder-and-general-contractor": { description: "Extensions, renovations and building work", image: "Builders.png" },
  plumber: { description: "Repairs, installations and leaks", image: "plumber.png" },
  electrician: { description: "Installations, rewiring and electrical checks", image: "Electricians.png" },
  roofer: { description: "Repairs, new roofs and maintenance", image: "Roofers.png" },
  "painter-and-decorator": { description: "Interior and exterior painting", image: "Painters & Decorators.png" },
  "kitchen-specialist": { description: "Kitchen design, fitting and worktops" },
};

const popular = POPULAR_SERVICE_SLUGS.flatMap((slug) => {
  const service = getService(slug);
  if (!service) return [];
  const { description, image } = copy[slug] ?? {};
  const local = image ? { url: encodeURI(IMG + image), alt: "" } : undefined;
  return [{ service, description, image: serviceImage(slug) ?? local }];
});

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

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {popular.map(({ service, description, image }) => (
            <li key={service.slug} className="reveal">
              <ServiceCard
                service={service}
                description={description}
                image={image}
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
