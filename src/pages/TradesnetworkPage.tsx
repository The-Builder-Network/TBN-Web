import { Helmet } from "react-helmet-async";
import TradespersonHero from "@/components/tradesnetwork/HeroSection";
import TradespersonHowItWorks from "@/components/tradesnetwork/HowItWorksSection";
import TradespersonFeatures from "@/components/tradesnetwork/FeaturesSection";
import GetStartedBanner from "@/components/tradesnetwork/GetStartedBanner";
import TradespersonAppSection from "@/components/tradesnetwork/AppSection";

const TradesNetwork = () => {
  return (
    <>
      <Helmet>
        <title>Join The Builder Network — Get local trade work</title>
        <meta
          name="description"
          content="Find local trade jobs posted by homeowners. Join The Builder Network for free and get leads that match your trade and area."
        />
      </Helmet>
      <div className="flex flex-col">
        <TradespersonHero />
        <TradespersonHowItWorks />
        <TradespersonFeatures />
        <TradespersonAppSection />
      </div>
      <GetStartedBanner />
    </>
  );
};

export default TradesNetwork;
