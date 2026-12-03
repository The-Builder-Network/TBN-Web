import { StoreBadges } from "@/components/home/sections/DownloadAppSection";

/** Tradesperson-facing app promo; the homepage keeps the homeowner version. */
const TradespersonAppSection = () => {
  return (
    <section className="overflow-hidden bg-background pb-16 pt-4 md:pb-24 md:pt-8">
      <div className="container grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="reveal">
          <img
            src="/images/new-images/trades-app-mockup.webp"
            alt="The Builder Network on laptop and phone, showing a list of new leads with trade, location and time posted"
            loading="lazy"
            decoding="async"
            className="w-full"
          />
        </div>

        <div className="reveal">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            The Builder Network app
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl lg:text-5xl">
            Manage your
            <br className="hidden sm:inline" /> projects on the go
          </h2>
          <p className="mt-5 max-w-lg text-muted-foreground md:text-lg">
            Post jobs, receive updates, chat with professionals and keep track
            of your projects — all from your phone.
          </p>

          <StoreBadges className="mt-10" />
        </div>
      </div>
    </section>
  );
};

export default TradespersonAppSection;
