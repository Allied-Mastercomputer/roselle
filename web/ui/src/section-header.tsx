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
      <h2 id={id} className="flex items-center gap-row-gap text-label text-muted-foreground uppercase">
        {Icon && <Icon aria-hidden className="size-icon" />}
        {title}
      </h2>
      {children}
    </div>
  );
}
