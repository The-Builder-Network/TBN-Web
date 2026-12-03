import { ArrowRight, MessageSquare, Smartphone, User } from "lucide-react";
import { Button } from "@/components/ui/button";

// Numbered, colour-coded steps (same look as the design reference); each colour pairs the number badge and icon
const steps = [
  {
    icon: Smartphone,
    title: "Receive tailored leads",
    description:
      "Set up your free professional profile and we'll send you leads that match your skills and work area.",
    badge: "bg-emerald-600",
    iconColor: "text-emerald-600",
  },
  {
    icon: User,
    title: "Express interest",
    description:
      "Respond to as many leads as you like. Based on your profile, work history and reviews, customers decide who to share their details with.",
    badge: "bg-blue-600",
    iconColor: "text-blue-600",
  },
  {
    icon: MessageSquare,
    title: "Connect and arrange",
    description:
      "If you're shortlisted, we charge you a fee for the customer's contact details so you can get in touch to exchange more details about the job.",
    badge: "bg-orange-500",
    iconColor: "text-orange-500",
  },
];

const TradespersonHowItWorks = () => {
  return (
    <section className="bg-muted/50 py-16 md:py-20">
      <div className="container">
        <h2 className="mb-12 text-center text-2xl font-bold text-foreground md:text-4xl">
          How to find the work you want
        </h2>

        <ol className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, description, badge, iconColor }, i) => (
            <li
              key={title}
              className="relative flex flex-col items-center rounded-xl border bg-card p-6 text-center shadow-card"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white ${badge}`}
              >
                {i + 1}
              </span>
              <Icon className={`mt-5 h-8 w-8 ${iconColor}`} aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
              {i < steps.length - 1 && (
                <span
                  className="absolute -right-[1.375rem] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-background text-primary md:flex"
                  aria-hidden
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-10 text-center">
          <Button
            size="lg"
            className="px-8 font-bold"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Sign up for free
          </Button>
        </div>
      </div>
    </section>
  );
};

export default TradespersonHowItWorks;
