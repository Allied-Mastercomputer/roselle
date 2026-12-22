import { cn } from "./cn";

/** Three dots that pulse in turn while something is on its way; `label` is read out in their place. */
export function LoadingDots({ label, className }: { readonly label: string; readonly className?: string }) {
  return (
    <span data-slot="loading-dots" role="status" aria-label={label} className={cn("inline-flex items-center gap-inline-gap", className)}>
      {[0, 160, 320].map((delay) => (
        <span
          key={delay}
          aria-hidden
          className="size-inline-gap animate-pulse rounded-pill bg-text-tertiary motion-reduce:animate-none"
          style={{ animationDelay: `${String(delay)}ms` }}
        />
      ))}
    </span>
  );
}
