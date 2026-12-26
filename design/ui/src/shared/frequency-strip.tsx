import { cn } from "./cn";

/** How often something comes up in one part of a work: not at all, now and then, or often. */
export type Frequency = "none" | "some" | "often";

const levels = {
  none: "bg-surface-selected",
  some: "bg-chart-1/wash",
  often: "bg-chart-1",
} as const satisfies Record<Frequency, string>;

/**
 * Where in a work something comes up: a cell for each part (a chapter, a page), darker the more often it is there. It
 * shows a pattern, not numbers; `label` says what the pattern is, for assistive technology.
 */
export function FrequencyStrip({
  label,
  parts,
  className,
}: {
  /** What the strip shows, in words ("Hands shake: in 9 of 14 chapters"). */
  readonly label: string;
  readonly parts: readonly Frequency[];
  readonly className?: string;
}) {
  return (
    <div role="img" aria-label={label} data-slot="frequency-strip" className={cn("flex gap-inline-gap", className)}>
      {parts.map((level, index) => (
        <span key={index} className={cn("h-icon-xl min-w-0 flex-1 rounded-check", levels[level])} />
      ))}
    </div>
  );
}
