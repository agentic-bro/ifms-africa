import * as React from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { COUNTRIES, COUNTRY_BY_CODE, type Country } from "@/data/countries";
import { CountryFlag } from "@/components/shared/CountryFlag";

interface CountryComboboxProps {
  value?: string; // ISO2 code
  onChange: (code: string) => void;
  placeholder?: string;
  id?: string;
  required?: boolean;
  className?: string;
}

export const CountryCombobox: React.FC<CountryComboboxProps> = ({
  value,
  onChange,
  placeholder,
  id,
  required,
  className,
}) => {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const isEn = i18n.language?.startsWith("en");

  const getName = (c: Country) => (isEn ? c.name_en : c.name_fr);
  const selected = value ? COUNTRY_BY_CODE[value] : undefined;

  const africa = COUNTRIES.filter((c) => c.africa);
  const others = COUNTRIES.filter((c) => !c.africa);

  return (
    <>
      {/* Hidden field for native form validation/FormData */}
      <input
        type="hidden"
        name={id}
        value={value ?? ""}
        required={required}
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              "w-full justify-between font-normal h-10",
              !selected && "text-muted-foreground",
              className,
            )}
          >
            {selected ? (
              <span className="flex items-center gap-2 truncate">
                <CountryFlag code={selected.code} title={getName(selected)} />
                <span className="truncate">{getName(selected)}</span>
              </span>
            ) : (
              <span>{placeholder ?? t("common.country.placeholder")}</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[--radix-popover-trigger-width] p-0 z-50"
          align="start"
        >
          <Command
            filter={(itemValue, search) => {
              // itemValue = `${code} ${name_fr} ${name_en} ${dial}` (lowercased)
              return itemValue.includes(search.toLowerCase()) ? 1 : 0;
            }}
          >
            <CommandInput placeholder={t("common.country.search")} />
            <CommandList>
              <CommandEmpty>{t("common.country.empty")}</CommandEmpty>
              <CommandGroup heading={t("common.country.groupAfrica")}>
                {africa.map((c) => (
                  <CountryRow
                    key={c.code}
                    country={c}
                    label={getName(c)}
                    selected={value === c.code}
                    onSelect={() => {
                      onChange(c.code);
                      setOpen(false);
                    }}
                  />
                ))}
              </CommandGroup>
              <CommandGroup heading={t("common.country.groupOthers")}>
                {others.map((c) => (
                  <CountryRow
                    key={c.code}
                    country={c}
                    label={getName(c)}
                    selected={value === c.code}
                    onSelect={() => {
                      onChange(c.code);
                      setOpen(false);
                    }}
                  />
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </>
  );
};

const CountryRow: React.FC<{
  country: Country;
  label: string;
  selected: boolean;
  onSelect: () => void;
}> = ({ country, label, selected, onSelect }) => (
  <CommandItem
    value={`${country.code} ${country.name_fr} ${country.name_en} ${country.dial}`.toLowerCase()}
    onSelect={onSelect}
  >
    <CountryFlag code={country.code} title={label} className="mr-2" />
    <span className="flex-1 truncate">{label}</span>
    <span className="text-xs text-muted-foreground ml-2">{country.dial}</span>
    <Check
      className={cn(
        "ml-2 h-4 w-4",
        selected ? "opacity-100" : "opacity-0",
      )}
    />
  </CommandItem>
);
