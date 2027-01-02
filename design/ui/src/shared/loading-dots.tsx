import { cn } from "./cn";

/**
 * Three dots that pulse in turn while something is on its way, or with `bounce` grow and shrink in turn; `label` is read
 * out in their place.
 */
export function LoadingDots({
  label,
  bounce = false,
  className,
}: {
  readonly label: string;
  readonly bounce?: boolean;
  readonly className?: string;
}) {
  return (
    <span data-slot="loading-dots" role="status" aria-label={label} className={cn("inline-flex items-center gap-(--am-look-loading-dots-gap,var(--am-density-inline-gap))", className)}>
      {[0, 1, 2].map((at) => (
        <span
          key={at}
          aria-hidden
          className={cn(
            "size-(--am-look-loading-dots-dot,var(--am-density-inline-gap)) rounded-pill bg-(--am-look-loading-dots-ground,var(--am-color-text-tertiary)) motion-reduce:animate-none",
            bounce ? "animate-swell" : "animate-pulse",
          )}
          style={{ animationDelay: `${String(at * (bounce ? 280 : 160))}ms` }}
        />
      ))}
    </span>
  );
}
