import { useId } from "react";
import { Input } from "@/components/ui/input";

interface UKPhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label?: string;
  error?: string;
  className?: string;
}

/**
 * One free-form UK phone field: accepts 07911 123456, 020 7946 0958,
 * +44 7911 123456 etc. Validate/normalise with helpers/ukPhoneHelper.
 */
export default function UKPhoneInput({
  value,
  onChange,
  onBlur,
  label = "Phone number",
  error,
  className,
}: UKPhoneInputProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium block mb-1.5">
        {label}
      </label>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d\s+()-]/g, ""))}
        onBlur={onBlur}
        placeholder="07911 123456"
        aria-invalid={!!error}
        className={`h-12 text-base ${error ? "border-destructive" : ""}`}
      />
      {error ? (
        <p className="text-xs text-destructive mt-1">{error}</p>
      ) : (
        <p className="text-xs text-muted-foreground mt-1">
          UK numbers only, e.g. 07911 123456.
        </p>
      )}
    </div>
  );
}
