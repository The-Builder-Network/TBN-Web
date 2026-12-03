import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Closing "Ready to get started?" banner for the tradesperson landing page. */
const GetStartedBanner = () => (
  <section className="bg-background py-12 md:py-16">
    <div className="container">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-6 py-10 sm:px-10 md:flex-row md:items-center md:px-14">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-primary-foreground md:text-3xl">
            Ready to get started?
          </h2>
          <p className="mt-2 text-primary-foreground/85">
            Join for free and get leads that match your trade and area.
          </p>
        </div>
        <Button
          asChild
          size="lg"
          className="shrink-0 bg-background font-semibold text-primary hover:bg-background/90"
        >
          <Link
            to="/tradesnetwork"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Sign up for free
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </div>
  </section>
);

export default GetStartedBanner;
