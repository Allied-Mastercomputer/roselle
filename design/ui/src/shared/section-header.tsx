import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** A section's heading in the label style, with an optional icon and an action or link at its end. */
export function SectionHeader({
  title,
  icon: Icon,
  id,
  children,
}: {
  readonly title: string;
  readonly icon?: LucideIcon;
  /** The heading's id, for the section's `aria-labelledby`. */
  readonly id?: string;
  readonly children?: ReactNode;
}) {
  return (
    <div className="flex min-h-control-sm items-center justify-between gap-row-gap">
      <h2 id={id} className="flex items-center gap-inline-gap text-label-13 text-text-secondary">
        {Icon && <Icon aria-hidden className="size-icon" />}
        {title}
      </h2>
      {children}
    </div>
  );
}

/** The heading of a page's main part: its title, a line of facts beside it and a link (`children`) at the end. */
export function SectionTitle({
  title,
  detail,
  children,
}: {
  readonly title: string;
  readonly detail?: ReactNode;
  readonly children?: ReactNode;
}) {
  return (
    <div data-slot="section-title" className="flex flex-wrap items-baseline gap-row-gap">
      <h2 className="text-heading-20 text-text-primary">{title}</h2>
      {detail !== undefined && <span className="text-copy-13 text-text-secondary">{detail}</span>}
      {children !== undefined && <span className="ml-auto text-label-13 text-text-link">{children}</span>}
    </div>
  );
}
