import { useEffect, useId, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { checkUsernameApi } from "@/api/auth";
import {
  normaliseUsername,
  usernameFormatProblem,
} from "@/helpers/usernameHelper";

export type UsernameStatus = "empty" | "checking" | "available" | "unavailable";

interface UsernameFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** Reports whether the current value can be submitted. */
  onStatusChange: (status: UsernameStatus) => void;
  /** A server error from submit (e.g. someone took it a moment ago). */
  externalError?: string;
}

/** Username input with a debounced live availability check and a profile URL preview. */
export default function UsernameField({
  value,
  onChange,
  onStatusChange,
  externalError,
}: UsernameFieldProps) {
  const id = useId();
  const username = normaliseUsername(value);
  const [result, setResult] = useState<{
    username: string;
    reason?: string;
  } | null>(null);

  const formatProblem = username ? usernameFormatProblem(username) : null;
  const settled = result?.username === username;
  let status: UsernameStatus = "empty";
  if (username) {
    if (formatProblem || (settled && result.reason)) status = "unavailable";
    else status = settled ? "available" : "checking";
  }
  if (externalError) status = "unavailable";
  const reason = externalError || formatProblem || result?.reason;

  useEffect(() => onStatusChange(status), [status, onStatusChange]);

  useEffect(() => {
    if (!username || usernameFormatProblem(username)) return;
    let stale = false;
    const t = setTimeout(async () => {
      try {
        const res = await checkUsernameApi(username);
        if (!stale) setResult({ username, reason: res.reason });
      } catch {
        // Can't verify (offline / rate limited): the server re-checks on submit.
        if (!stale)
          setResult({
            username,
            reason: "Couldn't check right now, try again",
          });
      }
    }, 400);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [username]);

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium block">
        Username <span className="text-destructive">*</span>
      </label>
      <div className="relative">
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.toLowerCase())}
          placeholder="john-smith"
          maxLength={40}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={status === "unavailable"}
          aria-describedby={`${id}-hint`}
          className={`pr-9 ${status === "unavailable" ? "border-destructive" : status === "available" ? "border-green-600" : ""}`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2" aria-hidden>
          {status === "checking" && (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          )}
          {status === "available" && (
            <Check className="h-4 w-4 text-green-600" />
          )}
          {status === "unavailable" && (
            <X className="h-4 w-4 text-destructive" />
          )}
        </span>
      </div>
      <p id={`${id}-hint`} role="status" className="text-xs min-h-4">
        {status === "available" && (
          <span className="text-green-700">Username is available</span>
        )}
        {status === "unavailable" && (
          <span className="text-destructive">{reason}</span>
        )}
        {status === "checking" && (
          <span className="text-muted-foreground">Checking availability…</span>
        )}
        {status === "empty" && (
          <span className="text-muted-foreground">
            3–30 letters, numbers or hyphens. You can't change it later.
          </span>
        )}
      </p>
      {username && (
        <p className="text-xs text-muted-foreground break-all">
          Your profile: {window.location.host}/tradesperson/
          <span className="font-semibold text-foreground">{username}</span>
        </p>
      )}
    </div>
  );
}
