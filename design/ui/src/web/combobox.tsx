import { CheckIcon, ChevronsUpDownIcon, SearchIcon, XIcon } from "../shared/icons";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useState, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./command";
import { fieldFrame, fieldSizes, floatingPanel, focusRing, type FieldSize } from "../shared/styles";

/** One choice of a combobox or a multi-select. */
export interface ComboboxOption {
  readonly value: string;
  readonly label: string;
  readonly description?: string;
}

const trigger = cn(fieldFrame, "flex w-full min-w-0 items-center gap-row-gap text-left");

/** The list both pickers open: a filter field and the options, each with a tick when it is picked. */
function OptionList({
  options,
  picked,
  onPick,
  searchPlaceholder,
  emptyLabel,
}: {
  readonly options: readonly ComboboxOption[];
  readonly picked: (value: string) => boolean;
  readonly onPick: (value: string) => void;
  readonly searchPlaceholder: string;
  readonly emptyLabel: string;
}) {
  return (
    <Command>
      <CommandInput placeholder={searchPlaceholder} />
      <CommandList>
        <CommandEmpty>{emptyLabel}</CommandEmpty>
        <CommandGroup>
          {options.map((option) => (
            <CommandItem
              key={option.value}
              value={`${option.label} ${option.value}`}
              onSelect={() => {
                onPick(option.value);
              }}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{option.label}</span>
                {option.description !== undefined && (
                  <span className="truncate text-copy-13 text-text-secondary">{option.description}</span>
                )}
              </span>
              <CheckIcon className={cn("size-icon-sm", picked(option.value) ? "opacity-100" : "opacity-0")} />
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

/**
 * A field that opens a filtered list and picks one option. The closed field shows the picked option, or
 * `placeholder`; a clear button (`clearLabel`) empties it.
 */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder,
  emptyLabel,
  clearLabel,
  disabled = false,
  size = "default",
  className,
}: {
  readonly options: readonly ComboboxOption[];
  readonly value: string | undefined;
  readonly onValueChange: (value: string | undefined) => void;
  readonly placeholder: string;
  readonly searchPlaceholder: string;
  readonly emptyLabel: string;
  readonly clearLabel: string;
  readonly disabled?: boolean;
  readonly size?: FieldSize;
  readonly className?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div data-slot="combobox" className={cn("relative flex items-center", className)}>
        <PopoverPrimitive.Trigger disabled={disabled} data-size={size} className={cn(trigger, fieldSizes[size])}>
          <SearchIcon aria-hidden className="size-icon shrink-0 text-text-tertiary" />
          <span className={cn("min-w-0 flex-1 truncate", current === undefined && "text-text-tertiary")}>
            {current?.label ?? placeholder}
          </span>
          {current === undefined && <ChevronsUpDownIcon aria-hidden className="size-icon shrink-0 text-text-tertiary" />}
        </PopoverPrimitive.Trigger>
        {current !== undefined && !disabled && (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={() => {
              onValueChange(undefined);
            }}
            className="absolute right-inset flex size-control-xs items-center justify-center rounded-control text-text-tertiary hover:bg-surface-hover hover:text-text-primary"
          >
            <XIcon className="size-icon-sm" />
          </button>
        )}
      </div>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          className={cn(floatingPanel, "z-50 w-(--radix-popover-trigger-width) min-w-menu-width overflow-hidden")}
        >
          <OptionList
            options={options}
            picked={(v) => v === value}
            onPick={(v) => {
              onValueChange(v === value ? undefined : v);
              setOpen(false);
            }}
            searchPlaceholder={searchPlaceholder}
            emptyLabel={emptyLabel}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/**
 * A field that picks several options: each picked one shows as a chip with a remove button (`removeLabel` names it,
 * `{label}` standing for the option), and the list stays open while you pick.
 */
export function MultiSelect({
  options,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder,
  emptyLabel,
  removeLabel,
  disabled = false,
  className,
}: {
  readonly options: readonly ComboboxOption[];
  readonly value: readonly string[];
  readonly onValueChange: (value: string[]) => void;
  readonly placeholder: string;
  readonly searchPlaceholder: string;
  readonly emptyLabel: string;
  readonly removeLabel: string;
  readonly disabled?: boolean;
  readonly className?: string;
}) {
  const picked = options.filter((o) => value.includes(o.value));
  const toggle = (v: string) => {
    onValueChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };
  const chips: ReactNode = picked.map((o) => (
    <span
      key={o.value}
      className="inline-flex h-control-xs items-center gap-inline-gap rounded-control bg-surface-active pr-inset-tight pl-inset text-label-12 text-text-primary"
    >
      {o.label}
      <button
        type="button"
        disabled={disabled}
        aria-label={removeLabel.replace("{label}", o.label)}
        onClick={() => {
          toggle(o.value);
        }}
        className={cn(focusRing, "flex items-center rounded-check text-text-tertiary hover:text-text-primary")}
      >
        <XIcon className="size-icon-sm" />
      </button>
    </span>
  ));
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Anchor
        data-slot="multi-select"
        className={cn(
          trigger,
          fieldSizes.default,
          "h-auto min-h-control-height flex-wrap py-inset-tight has-[button:focus-visible]:border-line-focus",
          disabled && "opacity-disabled",
          className,
        )}
      >
        {chips}
        <PopoverPrimitive.Trigger
          disabled={disabled}
          aria-label={placeholder}
          className="flex min-w-0 flex-1 items-center gap-inline-gap self-stretch text-left outline-none disabled:cursor-not-allowed"
        >
          <span className="min-w-0 flex-1 truncate text-text-tertiary">{picked.length === 0 ? placeholder : ""}</span>
          <ChevronsUpDownIcon aria-hidden className="size-icon shrink-0 text-text-tertiary" />
        </PopoverPrimitive.Trigger>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          className={cn(floatingPanel, "z-50 w-(--radix-popover-trigger-width) min-w-menu-width overflow-hidden")}
        >
          <OptionList
            options={options}
            picked={(v) => value.includes(v)}
            onPick={toggle}
            searchPlaceholder={searchPlaceholder}
            emptyLabel={emptyLabel}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
