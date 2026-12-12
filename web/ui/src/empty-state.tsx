import type { ReactNode } from "react";

/** What a place holds when it holds nothing yet: what is missing and what to do next, with the action to do it. */
export function EmptyState({
  title,
  hint,
  children,
}: {
  readonly title: string;
  readonly hint: string;
  readonly children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-row-gap rounded-card border border-dashed p-panel-padding">
      <p className="text-body">{title}</p>
      <p className="text-caption text-muted-foreground">{hint}</p>
      {children}
    </div>
  );
}
