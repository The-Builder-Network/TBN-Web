import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { getService, getTrade, searchTrades } from "@/lib/taxonomy";

interface TradeComboboxProps {
  /** Selected trade slug ("" for none) */
  value: string;
  onChange: (tradeSlug: string) => void;
  /** Only offer trades in this service */
  serviceSlug?: string;
  placeholder?: string;
  triggerClassName?: string;
  /** Adds a first option that clears the selection, e.g. "All trades" */
  clearLabel?: string;
  id?: string;
  "aria-label"?: string;
}

/**
 * Searchable trade picker: all trades grouped by service, matching on the
 * trade or service name. Arrow keys + Enter via cmdk.
 */
const TradeCombobox = ({
  value,
  onChange,
  serviceSlug,
  placeholder = "What trade do you need?",
  triggerClassName = "h-12 text-base",
  clearLabel,
  id,
  "aria-label": ariaLabel,
}: TradeComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const groups = useMemo(
    () => searchTrades(query, { serviceSlug }),
    [query, serviceSlug],
  );
  const selected = getTrade(value);
  const showServiceInTrigger = selected && !serviceSlug;

  const pick = (slug: string) => {
    onChange(slug);
    setOpen(false);
    setQuery("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={ariaLabel}
          className={cn(
            "w-full justify-between font-normal hover:bg-muted hover:text-foreground",
            triggerClassName,
          )}
        >
          {selected ? (
            <span className="truncate">
              {selected.name}
              {showServiceInTrigger && (
                <span className="text-muted-foreground">
                  {" "}
                  · {getService(selected.serviceSlug)?.name}
                </span>
              )}
            </span>
          ) : (
            <span className="truncate text-muted-foreground">
              {placeholder}
            </span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(var(--radix-popover-trigger-width),calc(100vw-2rem))] min-w-[18rem] p-0"
        align="start"
      >
        {/* Filtering is ours (searchTrades), not cmdk's fuzzy scorer */}
        <Command shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Search trades, e.g. boiler, kitchen…"
          />
          <CommandList className="max-h-[min(360px,50vh)]">
            <CommandEmpty>No matching trade.</CommandEmpty>
            {clearLabel && !query && (
              <CommandGroup>
                <CommandItem value="__clear" onSelect={() => pick("")}>
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value ? "opacity-0" : "opacity-100",
                    )}
                  />
                  {clearLabel}
                </CommandItem>
              </CommandGroup>
            )}
            {groups.map(({ service, trades }) => (
              <CommandGroup
                key={service.slug}
                heading={serviceSlug ? undefined : service.name}
              >
                {trades.map((t) => (
                  <CommandItem
                    key={t.slug}
                    value={t.slug}
                    onSelect={() => pick(t.slug)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4 shrink-0",
                        value === t.slug ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {t.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default TradeCombobox;
