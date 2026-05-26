import * as React from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  COUNTRIES,
  COUNTRY_BY_CODE,
  DEFAULT_COUNTRY_CODE,
  type Country,
} from "@/data/countries";
import { CountryFlag } from "@/components/shared/CountryFlag";

interface PhoneInputProps {
  /** Hidden input name; submitted as full international phone (e.g. "+225 07 08 76 45 26"). */
  name: string;
  id?: string;
  /** ISO2 code of the country to use for the dial prefix. Synchronised with the parent country field if provided. */
  countryCode?: string;
  onCountryChange?: (code: string) => void;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string; // local number portion (no dial code)
  className?: string;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  name,
  id,
  countryCode,
  onCountryChange,
  required,
  placeholder,
  defaultValue = "",
  className,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language?.startsWith("en");
  const getName = (c: Country) => (isEn ? c.name_en : c.name_fr);

  // Internal fallback when parent does not control country
  const [internalCode, setInternalCode] = React.useState<string>(
    countryCode ?? DEFAULT_COUNTRY_CODE,
  );
  const activeCode = countryCode ?? internalCode;
  const setCode = (code: string) => {
    if (onCountryChange) onCountryChange(code);
    else setInternalCode(code);
  };

  const country = COUNTRY_BY_CODE[activeCode] ?? COUNTRY_BY_CODE[DEFAULT_COUNTRY_CODE];

  const [local, setLocal] = React.useState<string>(defaultValue);
  const [open, setOpen] = React.useState(false);

  const fullValue = local.trim() ? `${country.dial} ${local.trim()}` : "";

  const africa = COUNTRIES.filter((c) => c.africa);
  const others = COUNTRIES.filter((c) => !c.africa);

  return (
    <div
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-background ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
        className,
      )}
    >
      <input type="hidden" name={name} value={fullValue} />

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 px-3 border-r border-input text-sm hover:bg-muted/50 transition-colors rounded-l-md"
            aria-label={t("common.phone.changeCountry")}
          >
            <CountryFlag code={country.code} title={getName(country)} />
            <span className="text-muted-foreground">{country.dial}</span>
            <ChevronDown className="h-3 w-3 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[280px] p-0 z-50" align="start">
          <Command
            filter={(itemValue, search) =>
              itemValue.includes(search.toLowerCase()) ? 1 : 0
            }
          >
            <CommandInput placeholder={t("common.country.search")} />
            <CommandList>
              <CommandEmpty>{t("common.country.empty")}</CommandEmpty>
              <CommandGroup heading={t("common.country.groupAfrica")}>
                {africa.map((c) => (
                  <Row
                    key={c.code}
                    country={c}
                    label={getName(c)}
                    onSelect={() => {
                      setCode(c.code);
                      setOpen(false);
                    }}
                  />
                ))}
              </CommandGroup>
              <CommandGroup heading={t("common.country.groupOthers")}>
                {others.map((c) => (
                  <Row
                    key={c.code}
                    country={c}
                    label={getName(c)}
                    onSelect={() => {
                      setCode(c.code);
                      setOpen(false);
                    }}
                  />
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        required={required}
        placeholder={placeholder ?? t("common.phone.placeholder")}
        value={local}
        maxLength={20}
        onChange={(e) => setLocal(e.target.value.replace(/[^\d\s().-]/g, ""))}
        className="flex-1 bg-transparent px-3 py-2 text-base md:text-sm placeholder:text-muted-foreground focus:outline-none rounded-r-md"
      />
    </div>
  );
};

const Row: React.FC<{
  country: Country;
  label: string;
  onSelect: () => void;
}> = ({ country, label, onSelect }) => (
  <CommandItem
    value={`${country.code} ${country.name_fr} ${country.name_en} ${country.dial}`.toLowerCase()}
    onSelect={onSelect}
  >
    <CountryFlag code={country.code} title={label} className="mr-2" />
    <span className="flex-1 truncate text-sm">{label}</span>
    <span className="text-xs text-muted-foreground ml-2">{country.dial}</span>
  </CommandItem>
);
