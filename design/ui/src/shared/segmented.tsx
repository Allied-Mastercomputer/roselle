import { useId, type ReactNode } from "react";
import { cn } from "./cn";
import { segmentedLabel } from "./styles";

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
  labels = false,
  className,
}: {
  /** The group's name for screen readers. */
  readonly label: string;
  readonly value: Value;
  /** With an `icon` only that is seen, and the label is its tooltip and its name for screen readers, unless `labels`. */
  readonly options: readonly { readonly value: Value; readonly label: ReactNode; readonly icon?: ReactNode }[];
  readonly onValueChange: (value: Value) => void;
  readonly disabled?: boolean;
  readonly fill?: boolean;
  /** Shows the label after the icon. */
  readonly labels?: boolean;
  readonly className?: string;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="segmented"
      className={cn("flex items-center gap-(--am-look-segmented-gap,var(--am-component-hairline-width)) rounded-(--am-look-segmented-radius,var(--am-radius-control-lg)) bg-(--am-look-segmented-ground,var(--am-color-surface-sunken)) p-(--am-look-segmented-padding,var(--am-density-inset-tight)) shadow-(--am-look-segmented-shadow,var(--am-elevation-base)) ring-(length:--am-look-segmented-outline-width,0px) ring-(color:--am-look-segmented-outline,var(--am-color-line-subtle)) [--part:var(--am-look-segmented-radius-part,var(--am-radius-control))] [--end:max(var(--part),calc(var(--am-look-segmented-radius,var(--am-radius-control-lg))-var(--am-look-segmented-padding,var(--am-density-inset-tight))))] mobile:w-full", fill ? "w-full" : "w-fit", className)}
    >
      {options.map((option) => (
        <label
          key={option.value}
          {...(option.icon !== undefined && !labels && typeof option.label === "string" && { title: option.label })}
          className={cn(
            "inline-flex h-(--am-look-segmented-height,var(--am-density-control-sm)) cursor-pointer items-center justify-center gap-inline-gap rounded-(--part) px-control-padding whitespace-nowrap text-(color:--am-look-segmented-text,var(--am-color-text-secondary)) transition-colors ease-fade first:rounded-l-(--end) last:rounded-r-(--end) hover:text-text-primary has-checked:bg-(--am-look-segmented-ground-on,var(--am-color-surface-ground)) has-checked:text-(color:--am-look-segmented-text-on,var(--am-color-text-primary)) has-checked:shadow-(--am-look-segmented-shadow-on,var(--am-elevation-small)) has-focus-visible:outline-2 has-focus-visible:outline-line-focus has-disabled:pointer-events-none has-disabled:opacity-disabled mobile:min-w-0 mobile:flex-1 mobile:px-inset",
            segmentedLabel,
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
            <span aria-hidden className="flex [&_svg]:size-(--am-look-segmented-icon,var(--am-density-icon))">
              {option.icon}
            </span>
          )}
          {option.icon === undefined ? (
            option.label
          ) : (
            <span className={labels ? "pr-(--am-look-segmented-icon-end,0px)" : "sr-only"}>{option.label}</span>
          )}
        </label>
      ))}
    </div>
  );
}
