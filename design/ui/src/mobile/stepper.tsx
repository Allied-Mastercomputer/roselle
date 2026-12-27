import { MinusIcon, PlusIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { Button } from "../shared/button";

/** A number moved by small steps, with a full touch target on each side; the end of the range turns its button off. */
export function Stepper({
  label,
  value,
  shown,
  min,
  max,
  step = 1,
  lessLabel,
  moreLabel,
  onValueChange,
}: {
  /** What the number is, for assistive technology. */
  readonly label: string;
  readonly value: number;
  /** The value as it reads, when a bare number does not say enough ("$1.50"). */
  readonly shown?: ReactNode;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly lessLabel: string;
  readonly moreLabel: string;
  readonly onValueChange: (value: number) => void;
}) {
  return (
    <div role="group" aria-label={label} data-slot="stepper" className="inline-flex items-center gap-inline-gap">
      <Button
        variant="secondary"
        size="icon"
        aria-label={lessLabel}
        disabled={value <= min}
        onClick={() => {
          onValueChange(Math.max(min, value - step));
        }}
      >
        <MinusIcon aria-hidden />
      </Button>
      <output className="min-w-(--am-mobile-touch-target) text-center text-heading-16 tabular-nums">{shown ?? value}</output>
      <Button
        variant="secondary"
        size="icon"
        aria-label={moreLabel}
        disabled={value >= max}
        onClick={() => {
          onValueChange(Math.min(max, value + step));
        }}
      >
        <PlusIcon aria-hidden />
      </Button>
    </div>
  );
}
