import { ChevronLeftIcon, ChevronRightIcon } from "../shared/icons";
import type { MouseEvent, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

interface Sibling {
  readonly title: string;
  readonly href: string;
  /** Runs on a press, for an app that moves without loading the page. */
  readonly onClick?: ((event: MouseEvent) => void) | undefined;
}

function Link({ to, label, side }: { readonly to: Sibling; readonly label: ReactNode; readonly side: "previous" | "next" }) {
  const Chevron = side === "previous" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <a
      href={to.href}
      onClick={to.onClick}
      rel={side === "previous" ? "prev" : "next"}
      className={cn(
        focusRing,
        "group flex min-w-0 items-end gap-inline-gap rounded-control",
        side === "next" && "ml-auto flex-row-reverse text-right",
      )}
    >
      <Chevron aria-hidden className="size-icon shrink-0 text-text-secondary transition-transform group-hover:text-text-primary" />
      <span className="flex min-w-0 flex-col">
        <span className="text-copy-13 text-text-secondary">{label}</span>
        <span className="truncate text-label-14-strong text-text-primary">{to.title}</span>
      </span>
    </a>
  );
}

/**
 * Links to the page before and the page after in a sequence (pages of a domain, steps of a guide). Leave a side out at
 * either end rather than showing it disabled.
 */
export function Pagination({
  previous,
  next,
  previousLabel,
  nextLabel,
  label,
  className,
}: {
  readonly previous?: Sibling | undefined;
  readonly next?: Sibling | undefined;
  readonly previousLabel: string;
  readonly nextLabel: string;
  readonly label: string;
  readonly className?: string;
}) {
  return (
    <nav aria-label={label} data-slot="pagination" className={cn("flex items-end gap-section-gap", className)}>
      {previous !== undefined && <Link to={previous} label={previousLabel} side="previous" />}
      {next !== undefined && <Link to={next} label={nextLabel} side="next" />}
    </nav>
  );
}
