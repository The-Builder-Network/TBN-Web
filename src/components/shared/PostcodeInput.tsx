import { useState, useEffect, useRef } from "react";
import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { validateUKPostcode } from "@/helpers/postcodeHelper";

interface PostcodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidationChange: (isValid: boolean) => void;
  placeholder?: string;
  /** Height class, e.g. "h-12" or "h-14" */
  className?: string;
  /** Extra classes for the input (e.g. borderless inside a search bar) */
  inputClassName?: string;
  /** Show the status line over the content below instead of pushing it down (for compact bars) */
  floatingStatus?: boolean;
}

/**
 * Reusable UK postcode input with debounced validation via postcodes.io.
 * The status line under the input shows "Checking…", the error, or the resolved place name.
 * Callers should keep their submit button disabled until onValidationChange(true).
 */
const PostcodeInput = ({
  value,
  onChange,
  onValidationChange,
  placeholder = "e.g. SW1A 1AA",
  className = "h-12",
  inputClassName = "",
  floatingStatus = false,
}: PostcodeInputProps) => {
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState("");
  const [placeName, setPlaceName] = useState("");

  // Use a ref to always call the latest callback without re-triggering the effect
  const validationRef = useRef(onValidationChange);
  validationRef.current = onValidationChange;

  useEffect(() => {
    const postcode = value.trim();
    if (!postcode) {
      setPlaceName("");
      setError("");
      validationRef.current(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsValidating(true);
      setError("");

      const result = await validateUKPostcode(postcode);

      setPlaceName(result.placeName);
      setError(result.error);
      validationRef.current(result.isValid);
      setIsValidating(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [value]);

  const status = isValidating ? (
    <p className="text-xs text-muted-foreground" role="status">
      Checking postcode…
    </p>
  ) : error ? (
    <p className="text-xs text-destructive" role="alert">
      {error}
    </p>
  ) : placeName ? (
    <p
      className="flex items-center gap-1 text-xs text-muted-foreground"
      role="status"
    >
      <MapPin className="h-3 w-3 shrink-0" aria-hidden />
      <span className="truncate">{placeName}</span>
    </p>
  ) : null;

  return (
    <div className={floatingStatus ? "relative" : "space-y-1.5"}>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        className={`text-base ${className} ${inputClassName}`}
        placeholder={placeholder}
        autoComplete="postal-code"
      />
      {status && floatingStatus ? (
        <div className="absolute left-0 top-full z-10 mt-1 w-max max-w-[18rem] pl-1">
          {status}
        </div>
      ) : (
        status
      )}
    </div>
  );
};

export default PostcodeInput;
