import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Loader2 } from "lucide-react";
import TradeCombobox from "@/components/taxonomy/TradeCombobox";
import SelectedTrades from "@/components/register/SelectedTrades";
import { getService, getTrade, tradesOfService } from "@/lib/taxonomy";
import { useRegister, checkPhoneApi } from "@/api/auth";
import { useToast } from "@/hooks/use-toast";
import PasswordField from "@/components/shared/PasswordField";
import UKPhoneField from "@/components/shared/UKPhoneField";
import UsernameField, {
  type UsernameStatus,
} from "@/components/shared/UsernameField";
import {
  normaliseUsername,
  suggestUsername,
} from "@/helpers/usernameHelper";
import { isValidUKLocal } from "@/helpers/ukPhoneHelper";
import { useNavigate } from "react-router-dom";

interface TradeSignupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pre-fill email from the hero form */
  email: string;
  /** Pre-fill postcode from the hero form — stored so work-area tab can autofill */
  postcode: string;
  /** Service picked in the hero form; its trades are offered first */
  serviceSlug: string;
}

const TradeSignupModal = ({
  open,
  onOpenChange,
  email,
  postcode,
  serviceSlug,
}: TradeSignupModalProps) => {
  const navigate = useNavigate();
  const { mutate: register, isPending } = useRegister();
  const { toast } = useToast();

  const [step, setStep] = useState<"trades" | "details">("trades");
  // Trades are kept per hero service: picking another service starts afresh
  const [picked, setPicked] = useState({ serviceSlug, slugs: [] as string[] });
  const tradeSlugs = picked.serviceSlug === serviceSlug ? picked.slugs : [];
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  // Follows the name until the tradesperson edits it themselves
  const [username, setUsername] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("empty");
  const [usernameError, setUsernameError] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneExists, setPhoneExists] = useState(false);
  const [isCheckingPhone, setIsCheckingPhone] = useState(false);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const phoneDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const service = getService(serviceSlug);
  const serviceTrades = tradesOfService(serviceSlug);
  const otherTrades = tradeSlugs.filter(
    (s) => getTrade(s)?.serviceSlug !== serviceSlug,
  );
  const toggleTrade = (slug: string, on: boolean) =>
    setPicked((p) => {
      const cur = p.serviceSlug === serviceSlug ? p.slugs : [];
      return {
        serviceSlug,
        slugs: on
          ? cur.includes(slug)
            ? cur
            : [...cur, slug]
          : cur.filter((s) => s !== slug),
      };
    });

  // Debounced phone existence check
  useEffect(() => {
    setPhoneExists(false);
    setErrors((p) => ({ ...p, phone: "" }));

    if (!isValidUKLocal(phone)) return;

    const fullPhone = `+44${phone.replace(/\s/g, "")}`;

    if (phoneDebounceRef.current) clearTimeout(phoneDebounceRef.current);
    phoneDebounceRef.current = setTimeout(async () => {
      setIsCheckingPhone(true);
      try {
        const res = await checkPhoneApi(fullPhone);
        if (res.exists) {
          setPhoneExists(true);
          setErrors((p) => ({
            ...p,
            phone: "This phone number is already registered. Please log in.",
          }));
        }
      } catch {
        // silently ignore
      } finally {
        setIsCheckingPhone(false);
      }
    }, 600);

    return () => {
      if (phoneDebounceRef.current) clearTimeout(phoneDebounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone]);

  function validate() {
    const e: Record<string, string> = {};
    if (!firstName.trim() || firstName.trim().length > 50)
      e.firstName = "First name is required (max 50 chars)";
    if (!lastName.trim() || lastName.trim().length > 50)
      e.lastName = "Last name is required (max 50 chars)";
    if (usernameStatus !== "available")
      e.username = "Choose an available username";
    if (!isValidUKLocal(phone)) e.phone = "Enter a valid UK phone number";
    else if (phoneExists)
      e.phone = "This phone number is already registered. Please log in.";
    if (password.length < 8 || password.length > 128)
      e.password = "Password must be 8–128 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    register(
      {
        email,
        password,
        name: `${firstName.trim()} ${lastName.trim()}`,
        role: "TRADESPERSON",
        username: normaliseUsername(username),
        phone: `+44${phone.replace(/\s/g, "")}`,
        tradeSlugs,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          navigate(
            `/tradesperson/profile?tab=company-details&postcode=${encodeURIComponent(postcode)}`,
          );
        },
        onError: (err: unknown) => {
          const res = (
            err as {
              response?: { status?: number; data?: { message?: string } };
            }
          )?.response;
          const message =
            res?.data?.message ?? "Registration failed. Please try again.";
          if (res?.status === 409 && /username/i.test(message)) {
            setUsernameError(message);
            return;
          }
          toast({
            title: "Error",
            description: message,
            variant: "destructive",
          });
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) setStep("trades");
        onOpenChange(o);
      }}
    >
      <DialogContent className="sm:max-w-md gap-0 p-0 max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="text-xl font-bold">
            {step === "trades"
              ? "Choose your trades"
              : "Create a tradesperson account"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-1">
            {step === "trades"
              ? `Pick the ${service?.name ?? ""} trades you offer. You'll get leads for jobs in these trades.`
              : "You're almost there — just fill in a few details to get started."}
          </DialogDescription>
        </DialogHeader>

        {step === "trades" ? (
          <div className="p-6 space-y-5">
            <div role="group" aria-labelledby="signup-service-trades">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p id="signup-service-trades" className="text-sm font-semibold">
                  {service?.name} trades{" "}
                  <span className="text-destructive">*</span>
                </p>
                {serviceTrades.length > 1 && (
                  <button
                    type="button"
                    className="text-xs font-medium text-primary hover:underline"
                    onClick={() =>
                      serviceTrades.forEach((t) => toggleTrade(t.slug, true))
                    }
                  >
                    Select all
                  </button>
                )}
              </div>
              <div className="max-h-[38vh] space-y-1 overflow-y-auto rounded-lg border p-2">
                {serviceTrades.map((t) => (
                  <Label
                    key={t.slug}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 font-normal hover:bg-muted"
                  >
                    <Checkbox
                      checked={tradeSlugs.includes(t.slug)}
                      onCheckedChange={(v) => toggleTrade(t.slug, v === true)}
                    />
                    {t.name}
                  </Label>
                ))}
              </div>
            </div>

            <div>
              <Label
                htmlFor="other-trade"
                className="mb-1.5 block text-sm font-semibold"
              >
                Add trades from other services{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <TradeCombobox
                id="other-trade"
                value=""
                onChange={(slug) => slug && toggleTrade(slug, true)}
                placeholder="Search all trades…"
                triggerClassName="h-11"
              />
              {otherTrades.length > 0 && (
                <div className="mt-3">
                  <SelectedTrades
                    slugs={otherTrades}
                    onRemove={(slug) => toggleTrade(slug, false)}
                  />
                </div>
              )}
            </div>

            <Button
              type="button"
              className="w-full h-12 font-bold"
              disabled={tradeSlugs.length === 0}
              onClick={() => setStep("details")}
            >
              {tradeSlugs.length === 0
                ? "Choose at least one trade"
                : `Continue with ${tradeSlugs.length} trade${tradeSlugs.length === 1 ? "" : "s"}`}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <button
              type="button"
              onClick={() => setStep("trades")}
              className="-mt-1 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              {tradeSlugs.length} trade{tradeSlugs.length === 1 ? "" : "s"}{" "}
              selected · change
            </button>
            {/* Email — read-only, pre-filled */}
            <div className="space-y-1.5">
              <Label>Email address</Label>
              <Input
                value={email}
                readOnly
                className="bg-muted cursor-not-allowed"
                tabIndex={-1}
              />
            </div>

            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>
                  First name <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (!usernameTouched)
                      setUsername(suggestUsername(e.target.value, lastName));
                  }}
                  placeholder="John"
                  className={errors.firstName ? "border-destructive" : ""}
                  autoFocus
                />
                {errors.firstName && (
                  <p className="text-xs text-destructive">{errors.firstName}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>
                  Last name <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (!usernameTouched)
                      setUsername(suggestUsername(firstName, e.target.value));
                  }}
                  placeholder="Smith"
                  className={errors.lastName ? "border-destructive" : ""}
                />
                {errors.lastName && (
                  <p className="text-xs text-destructive">{errors.lastName}</p>
                )}
              </div>
            </div>

            {/* Username: public profile URL, permanent */}
            <UsernameField
              value={username}
              onChange={(v) => {
                setUsername(v);
                setUsernameTouched(true);
                setUsernameError("");
              }}
              onStatusChange={setUsernameStatus}
              externalError={usernameError}
            />

            {/* Phone */}
            <UKPhoneField
              label="Phone number"
              required
              value={phone}
              onChange={(v) => {
                setPhone(v);
                setPhoneExists(false);
                setErrors((p) => ({ ...p, phone: "" }));
              }}
              error={isCheckingPhone ? undefined : errors.phone}
            />
            {isCheckingPhone && (
              <p className="text-xs text-muted-foreground -mt-3 flex items-center gap-1">
                <Loader2 className="h-3 w-3 animate-spin" /> Checking…
              </p>
            )}

            {/* Password */}
            <PasswordField
              label="Password"
              value={password}
              onChange={setPassword}
              error={errors.password}
            />

            <Button
              type="submit"
              className="w-full h-12 font-bold mt-2"
              disabled={isPending || usernameStatus !== "available"}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account…
                </>
              ) : (
                "Create account"
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TradeSignupModal;
