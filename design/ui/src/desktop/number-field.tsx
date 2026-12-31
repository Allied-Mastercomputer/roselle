import { Select as SelectPrimitive } from "radix-ui";
import { useState, type KeyboardEvent } from "react";
import { cn } from "../shared/cn";
import { ChevronDownIcon, MinusIcon, PlusIcon } from "../shared/icons";
import { SelectContent, SelectItem } from "../shared/select";
import { focusRing } from "../shared/styles";

const side = "flex h-full w-icon-xl shrink-0 items-center justify-center text-text-secondary transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary disabled:pointer-events-none disabled:opacity-disabled [&_svg]:size-icon-sm";

/** How wide the words are: enough for the longest number there can be, so that the field keeps its width. */
const room = (min: number, max: number, step: number) => {
  const whole = (v: number) => String(Math.trunc(v)).length;
  const part = String(step).split(".")[1];
  const signs = Math.max(whole(min), whole(max)) + (part === undefined ? 0 : part.length + 1);
  return signs <= 2 ? "w-icon-xl" : signs === 3 ? "w-control-height" : "w-control-lg";
};

/**
 * A number that is typed, moved by one `step` at its sides, or picked from the usual ones in `presets`. What is typed
 * counts on Enter or when the field is left, brought inside the range; what is no number is taken back. The arrow keys up
 * and down move it by a step, or ten with Shift.
 */
export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  presets = [],
  plain = false,
  lessLabel = "Less",
  moreLabel = "More",
  presetsLabel = "Usual ones",
  onValueChange,
}: {
  /** What the number is, for assistive technology and its tooltip. */
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly unit?: string;
  readonly presets?: readonly number[];
  /** Only the number, without the buttons at its sides, where several stand together. */
  readonly plain?: boolean;
  readonly lessLabel?: string;
  readonly moreLabel?: string;
  readonly presetsLabel?: string;
  readonly onValueChange: (value: number) => void;
}) {
  const [typed, setTyped] = useState<string>();
  const set = (to: number) => {
    const next = Math.min(max, Math.max(min, to));
    if (next !== value) onValueChange(next);
  };
  const take = () => {
    const to = Number(typed?.replace(",", "."));
    if (typed !== undefined && typed.trim() !== "" && Number.isFinite(to)) set(to);
    setTyped(undefined);
  };
  const press = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key === "Enter") take();
    if (event.key === "Escape") setTyped(undefined);
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    setTyped(undefined);
    set(value + (event.key === "ArrowUp" ? step : -step) * (event.shiftKey ? 10 : 1));
  };
  return (
    <div
      role="group"
      aria-label={label}
      title={label}
      data-slot="number-field"
      className={cn(
        "inline-flex h-control-sm items-center overflow-hidden rounded-control border border-line-subtle bg-surface-ground text-text-primary transition-[color,border-color,box-shadow] ease-fade hover:border-line-strong has-[input:focus-visible]:border-line-focus has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-line-focus/halo",
        plain && "w-full min-w-0",
      )}
    >
      {!plain && (
        <button type="button" tabIndex={-1} aria-label={`${label}: ${lessLabel}`} disabled={value <= min} onClick={() => { set(value - step); }} className={side}>
          <MinusIcon aria-hidden />
        </button>
      )}
      {plain && unit !== undefined && <span className="pl-inset text-label-12 text-text-secondary">{unit}</span>}
      <input
        aria-label={label}
        inputMode="decimal"
        value={typed ?? String(value)}
        onChange={(event) => {
          setTyped(event.target.value);
        }}
        onFocus={(event) => {
          event.target.select();
        }}
        onBlur={take}
        onKeyDown={press}
        className={cn("h-full min-w-0 bg-transparent text-center text-label-13 tabular-nums outline-none", plain ? "w-full flex-1" : room(min, max, step))}
      />
      {!plain && unit !== undefined && <span className="pr-inset-tight text-label-12 text-text-secondary">{unit}</span>}
      {!plain && (
        <button type="button" tabIndex={-1} aria-label={`${label}: ${moreLabel}`} disabled={value >= max} onClick={() => { set(value + step); }} className={side}>
          <PlusIcon aria-hidden />
        </button>
      )}
      {presets.length > 0 && (
        <SelectPrimitive.Root value={String(value)} onValueChange={(to) => { set(Number(to)); }}>
          <SelectPrimitive.Trigger aria-label={`${label}: ${presetsLabel}`} className={cn(focusRing, side, "border-l border-line-subtle focus-visible:-outline-offset-2")}>
            <ChevronDownIcon aria-hidden />
          </SelectPrimitive.Trigger>
          <SelectContent>
            {presets.map((preset) => (
              <SelectItem key={preset} value={String(preset)}>
                {preset}
              </SelectItem>
            ))}
          </SelectContent>
        </SelectPrimitive.Root>
      )}
    </div>
  );
}
