import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/**
 * An app's frame: the sidebar stands on the frame itself, and everything else sits in one floating panel inset from
 * the frame's edges. Regions inside the panel are split by hairlines (`ShellHeader`, `ShellAside`), never by
 * nested panels.
 */
export function AppShell({
  sidebar,
  children,
  className,
}: {
  readonly sidebar?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      data-slot="app-shell"
      className={cn("flex h-full min-h-0 w-full bg-surface-sunken text-text-primary", className)}
    >
      {sidebar}
      <main
        data-slot="app-shell-panel"
        className={cn(
          "my-shell-inset mr-shell-inset flex min-w-0 flex-1 overflow-hidden rounded-card border border-line-subtle bg-surface-ground",
          !sidebar && "ml-shell-inset",
        )}
      >
        {children}
      </main>
    </div>
  );
}

/** A column of the panel: a header on top and content under it. */
export function ShellPane({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      data-slot="shell-pane"
      className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)}
      {...props}
    />
  );
}

/** The panel's header row: a title, then actions on the right. */
export function ShellHeader({ className, ...props }: ComponentProps<"header">) {
  return (
    <header
      data-slot="shell-header"
      className={cn(
        "flex h-shell-header shrink-0 items-center gap-row-gap border-b border-line-subtle px-panel-padding text-label-14 text-text-primary",
        className,
      )}
      {...props}
    />
  );
}

/** A side column inside the panel (sources, details), split from the main column by a hairline. */
export function ShellAside({ className, ...props }: ComponentProps<"aside">) {
  return (
    <aside
      data-slot="shell-aside"
      className={cn("flex min-h-0 w-panel-min shrink-0 flex-col border-l border-line-subtle", className)}
      {...props}
    />
  );
}
