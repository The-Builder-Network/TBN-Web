import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, MessageSquare, Plus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useJobs, inviteToJob, jobKeys } from "@/api/jobs";
import { extractError } from "@/api/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import TradeServiceLabel from "@/components/taxonomy/TradeServiceLabel";
import { getTrade } from "@/lib/taxonomy";
import type { JobSummary } from "@/api/types";

interface RequestQuoteButtonProps extends ButtonProps {
  username: string;
  name: string;
  /** The tradesperson's trades: matching jobs are listed first; pre-fills the post-a-job funnel. */
  tradeSlugs: string[];
  label?: string;
}

/**
 * MyBuilder-style "Request a quote": invite this tradesperson to one of your open
 * jobs, or post a new job that is sent to them first.
 */
export function RequestQuoteButton({
  username,
  name,
  tradeSlugs,
  label = "Request a quote",
  ...buttonProps
}: RequestQuoteButtonProps) {
  const { isHomeowner, isTradesperson } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busyJob, setBusyJob] = useState<string | null>(null);
  /** A job whose trade they don't list: confirm before sending (D24). */
  const [mismatch, setMismatch] = useState<JobSummary | null>(null);
  const { data: jobs } = useJobs({ view: "open", perPage: 20 }, isHomeowner);
  const offers = (job: JobSummary) => tradeSlugs.includes(job.tradeSlug);
  const openJobs = isHomeowner
    ? (jobs?.data ?? [])
        .filter((j) => j.status === "ACTIVE")
        .sort((a, b) => Number(offers(b)) - Number(offers(a)))
    : [];

  // One trade → start that trade's funnel; all in one service → filter step 1 to it.
  const services = new Set(tradeSlugs.map((t) => getTrade(t)?.serviceSlug));
  const postJobUrl = `/post-job?${new URLSearchParams({
    invite: username,
    ...(tradeSlugs.length === 1
      ? { trade: tradeSlugs[0] }
      : services.size === 1 && [...services][0]
        ? { service: [...services][0]! }
        : {}),
  })}`;

  function start() {
    if (isTradesperson) {
      toast({ title: "Sign in as a homeowner to request quotes" });
      return;
    }
    if (openJobs.length) setOpen(true);
    else navigate(postJobUrl);
  }

  async function invite(jobId: string) {
    setBusyJob(jobId);
    try {
      const r = await inviteToJob(jobId, username);
      void qc.invalidateQueries({ queryKey: jobKeys.all });
      setOpen(false);
      setMismatch(null);
      toast({
        title: r.alreadyInvited || r.alreadyResponded ? `${name} already has this job` : `${name} has been invited`,
        description: "We'll let you know when they respond.",
      });
    } catch (err) {
      toast({ title: "Could not send invite", description: extractError(err), variant: "destructive" });
    } finally {
      setBusyJob(null);
    }
  }

  return (
    <>
      <Button onClick={start} {...buttonProps}>
        <MessageSquare className="h-5 w-5 mr-2" />
        {label}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setMismatch(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request a quote from {name}</DialogTitle>
            <DialogDescription>Send them one of your open jobs, or post a new one.</DialogDescription>
          </DialogHeader>
          {mismatch ? (
            <div className="space-y-4">
              <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />
                <p>
                  {name} doesn't list <em>{mismatch.trade.name}</em> as one of their trades.
                  They'll still get your request, but may not take on this kind of work.
                </p>
              </div>
              <p className="text-sm">
                <span className="font-medium">{mismatch.title}</span>{" "}
                <span className="text-muted-foreground">#{mismatch.jobNumber}</span>
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button variant="outline" disabled={!!busyJob} onClick={() => setMismatch(null)}>
                  Back
                </Button>
                <Button disabled={!!busyJob} onClick={() => void invite(mismatch.id)}>
                  {busyJob ? "Sending…" : "Send anyway"}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <ul className="space-y-2">
                {openJobs.map((job) => (
                  <li key={job.id}>
                    <button
                      type="button"
                      disabled={!!busyJob}
                      onClick={() => (offers(job) ? void invite(job.id) : setMismatch(job))}
                      className="w-full rounded-lg border p-3 text-left hover:border-primary/50 disabled:opacity-60"
                    >
                      <span className="font-medium block">{job.title}</span>
                      <TradeServiceLabel tradeSlug={job.tradeSlug} variant="compact" />
                      <span className="text-xs text-muted-foreground block">
                        #{job.jobNumber} · {job.placeName ?? job.postcode}
                        {busyJob === job.id ? " · Sending…" : ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <Button variant="outline" onClick={() => navigate(postJobUrl)}>
                <Plus className="h-4 w-4 mr-2" />
                Post a new job instead
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
