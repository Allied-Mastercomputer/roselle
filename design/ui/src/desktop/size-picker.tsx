import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** One thickness of a line, or one size of words. */
export interface SizeOption {
  readonly value: string;
  /** Its name for assistive technology and its tooltip. */
  readonly label: string;
  /** How thick a line of it is, in pixels; words have none. */
  readonly line?: number;
}

/** How large words are shown, from the smallest option to the largest. */
const letters = ["text-label-12", "text-label-14", "text-heading-16", "text-heading-20"] as const;

/** One size of a few, each shown as it is: a line as thick as it draws, or a letter that grows. It stands in a `Toolbar`. */
export function SizePicker({
  label,
  options,
  value,
  onValueChange,
}: {
  /** What the size is of, for assistive technology. */
  readonly label: string;
  readonly options: readonly SizeOption[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} data-slot="size-picker" className="inline-flex items-center gap-inline-gap group-data-[orientation=vertical]/toolbar:flex-col">
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.label}
          title={option.label}
          onClick={() => {
            onValueChange(option.value);
          }}
          className={cn(
            focusRing,
            "inline-flex size-control-sm shrink-0 items-center justify-center rounded-control text-text-secondary transition-colors ease-fade hover:bg-surface-active/wash aria-checked:bg-surface-active aria-checked:text-text-link",
          )}
        >
          {option.line === undefined ? (
            <span aria-hidden className={letters[Math.min(index, letters.length - 1)]}>
              A
            </span>
          ) : (
            <span aria-hidden className="w-icon rounded-pill bg-current" style={{ height: option.line }} />
          )}
        </button>
      ))}
    </div>
  );
}