import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn";

const gaugeVariants = cva("relative inline-flex shrink-0 items-center justify-center", {
  variants: {
    size: { sm: "size-icon-lg", default: "size-control-lg", lg: "size-placeholder-height" },
  },
  defaultVariants: { size: "default" },
});

const colours = {
  accent: "text-accent-default",
  success: "text-status-success-fg",
  warning: "text-status-warning-fg",
  danger: "text-status-danger-fg",
};

/**
 * A share from 0 to 100 as a ring with a gap at the top. `tone` colours it; `auto` goes from danger through warning
 * to success as the share grows. `showValue` prints the number inside (not at the small size); `label` names the
 * share for assistive technology.
 */
export function Gauge({
  value,
  label,
  tone = "auto",
  showValue = false,
  size,
  className,
}: VariantProps<typeof gaugeVariants> & {
  readonly value: number;
  readonly label: string;
  readonly tone?: "auto" | keyof typeof colours;
  readonly showValue?: boolean;
  readonly className?: string;
}) {
  const share = Math.max(0, Math.min(100, value));
  const picked = tone === "auto" ? (share < 34 ? "danger" : share < 67 ? "warning" : "success") : tone;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const gap = 8;
  const track = circumference - gap;
  const filled = (share / 100) * track;
  return (
    <span
      data-slot="gauge"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={share}
      className={cn(gaugeVariants({ size }), colours[picked], className)}
    >
      <svg aria-hidden viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-surface-active"
          strokeDasharray={`${String(track - filled - (filled > 0 ? gap : 0))} ${String(circumference)}`}
          strokeDashoffset={-(filled + (filled > 0 ? gap : 0) + gap / 2)}
        />
        {filled > 0 && (
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            stroke="currentColor"
            strokeDasharray={`${String(filled)} ${String(circumference)}`}
            strokeDashoffset={-gap / 2}
          />
        )}
      </svg>
      {showValue && size !== "sm" && (
        <span className={cn("absolute font-medium text-text-primary", size === "lg" ? "text-heading-24" : "text-label-12")}>
          {Math.round(share)}
        </span>
      )}
    </span>
  );
}
