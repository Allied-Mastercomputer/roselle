import { useId, type ReactNode } from "react";
import { cn } from "./cn";

/**
 * One choice of a few, all in sight, in a sunken track with the chosen one raised: a view, a density. It is a group of
 * radio buttons; `Tabs` with `segmented` is for switching panels. On a phone it
 * fills the width in equal parts, as it does with `fill` anywhere.
 */
export function Segmented<Value extends string>({
  label,
  value,
  options,
  onValueChange,
  disabled = false,
  fill = false,
  className,
}: {
  /** The group's name for screen readers. */
  readonly label: string;
  readonly value: Value;
  /** With an `icon` only that is seen, and the label is its tooltip and its name for screen readers. */
  readonly options: readonly { readonly value: Value; readonly label: ReactNode; readonly icon?: ReactNode }[];
  readonly onValueChange: (value: Value) => void;
  readonly disabled?: boolean;
  readonly fill?: boolean;
  readonly className?: string;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="segmented"
      className={cn("flex items-center gap-hairline-width rounded-control-lg bg-surface-sunken p-inset-tight shadow-base mobile:w-full", fill ? "w-full" : "w-fit", className)}
    >
      {options.map((option) => (
        <label
          key={option.value}
          {...(option.icon !== undefined && typeof option.label === "string" && { title: option.label })}
          className={cn(
            "inline-flex h-control-sm cursor-pointer items-center justify-center gap-inline-gap rounded-control px-control-padding text-label-13 whitespace-nowrap text-text-secondary transition-colors ease-fade hover:text-text-primary has-checked:bg-surface-ground has-checked:text-text-primary has-checked:shadow-small has-focus-visible:outline-2 has-focus-visible:outline-line-focus has-disabled:pointer-events-none has-disabled:opacity-disabled mobile:min-w-0 mobile:flex-1 mobile:px-inset",
            fill && "min-w-0 flex-1 px-inset",
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            disabled={disabled}
            onChange={() => {
              onValueChange(option.value);
            }}
            className="sr-only"
          />
          {option.icon !== undefined && (
            <span aria-hidden className="flex [&_svg]:size-icon">
              {option.icon}
            </span>
          )}
          {option.icon === undefined ? option.label : <span className="sr-only">{option.label}</span>}
        </label>
      ))}
    </div>
  );
}
