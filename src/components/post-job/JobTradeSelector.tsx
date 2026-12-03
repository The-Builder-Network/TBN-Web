import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import TradeCombobox from "@/components/taxonomy/TradeCombobox";
import { getService } from "@/lib/taxonomy";

interface JobTradeSelectorProps {
  onSelect: (tradeSlug: string) => void;
  /** Only offer trades in this service (legacy ?service= links) */
  serviceSlug?: string;
}

/** Step 1 of posting a job: pick the trade. */
const JobTradeSelector = ({ onSelect, serviceSlug }: JobTradeSelectorProps) => {
  const [selected, setSelected] = useState("");
  const [filtered, setFiltered] = useState(true);
  const service = filtered ? getService(serviceSlug) : undefined;

  return (
    <div>
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Post a Job</h1>
        <div className="space-y-2">
          <div className="flex items-center justify-end text-xs">
            <span className="font-medium">0% complete</span>
          </div>
          <Progress value={0} className="h-2" />
        </div>
      </div>

      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <p className="text-muted-foreground">
          Tell us what you need done and connect with trusted, reviewed tradespeople near you.
        </p>

        <div className="space-y-4">
          <Label htmlFor="post-job-trade" className="text-md font-medium">
            {service ? `Which ${service.name} trade do you need?` : "What service do you need?"}{" "}
            <span className="text-red-500">*</span>
          </Label>
          <TradeCombobox
            id="post-job-trade"
            value={selected}
            onChange={setSelected}
            serviceSlug={service?.slug}
            placeholder="Select a service..."
          />
          {service && (
            <button
              type="button"
              className="text-sm text-primary hover:underline"
              onClick={() => setFiltered(false)}
            >
              Search all trades instead
            </button>
          )}
        </div>

        <Button
          size="lg"
          className="w-full"
          onClick={() => onSelect(selected)}
          disabled={!selected}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default JobTradeSelector;
