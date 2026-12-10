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
    <div className="flex min-h-8 items-center justify-between gap-2">
      <h2 id={id} className="flex items-center gap-2 text-label text-muted-foreground uppercase">
        {Icon && <Icon aria-hidden className="size-4" />}
        {title}
      </h2>
      {children}
    </div>
  );
}
