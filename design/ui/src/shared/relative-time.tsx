import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "./cn";
import { TooltipContent } from "./tooltip";

const steps: [Intl.RelativeTimeFormatUnit, number][] = [
  ["second", 60],
  ["minute", 60],
  ["hour", 24],
  ["day", 7],
  ["week", 4.345],
  ["month", 12],
  ["year", Number.POSITIVE_INFINITY],
];

/** `date` against `now` in the largest unit that fits ("5 minutes ago", "yesterday", "in 2 days"). */
export function relativeTime(date: number, now: number, locale?: string): string {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  let amount = (date - now) / 1000;
  for (const [unit, size] of steps) {
    if (Math.abs(amount) < size) return format.format(Math.round(amount), unit);
    amount /= size;
  }
  return format.format(Math.round(amount), "year");
}

/**
 * A time told as how long ago it was; hovering or focusing shows the exact local time and the UTC time under
 * `localLabel` and `utcLabel`. `now` fixes the reference time (tests, stories); it defaults to the clock.
 */
export function RelativeTime({
  date,
  now,
  locale,
  localLabel,
  utcLabel,
  className,
}: {
  readonly date: number | Date;
  readonly now?: number;
  readonly locale?: string;
  readonly localLabel: string;
  readonly utcLabel: string;
  readonly className?: string;
}) {
  const at = typeof date === "number" ? date : date.getTime();
  const exact = (timeZone?: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "medium", timeZone }).format(at);
  return (
    <TooltipPrimitive.Provider delayDuration={200}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>
          <time
            dateTime={new Date(at).toISOString()}
            tabIndex={0}
            data-slot="relative-time"
            className={cn("rounded-check underline decoration-line-subtle decoration-dotted underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-line-focus", className)}
          >
            {relativeTime(at, now ?? Date.now(), locale)}
          </time>
        </TooltipPrimitive.Trigger>
        <TooltipContent className="max-w-none">
          <dl className="grid grid-cols-[auto_auto] gap-x-row-gap gap-y-inline-gap">
            <dt className="text-text-secondary">{localLabel}</dt>
            <dd className="font-mono">{exact()}</dd>
            <dt className="text-text-secondary">{utcLabel}</dt>
            <dd className="font-mono">{exact("UTC")}</dd>
          </dl>
        </TooltipContent>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
