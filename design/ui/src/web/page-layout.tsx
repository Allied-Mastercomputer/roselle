import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { Page } from "./page";
import { focusRing } from "../shared/styles";

/**
 * A page inside the shell's panel: its content, a list to pick from on the left (`list`) and what stands beside the
 * content on the right (`aside`), split by hairlines. Each column scrolls alone; when the panel is narrow the columns
 * stack in that order and the page scrolls as one.
 */
export function PageLayout({
  list,
  listLabel,
  aside,
  asideLabel,
  width = "narrow",
  className,
  children,
}: {
  readonly list?: ReactNode;
  /** The list's name for assistive technology. */
  readonly listLabel?: string;
  readonly aside?: ReactNode;
  /** The side column's name for assistive technology. */
  readonly asideLabel?: string;
  readonly width?: ComponentProps<typeof Page>["width"];
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <div data-slot="page-layout" className={cn("@container flex min-h-0 flex-1 flex-col", className)}>
      <div data-scroller="" className="relative flex min-h-0 flex-1 flex-col overflow-y-auto @4xl:flex-row @4xl:overflow-hidden">
        {list !== undefined && (
          <nav
            aria-label={listLabel}
            className="relative flex shrink-0 flex-col gap-inline-gap border-b border-line-subtle px-inset py-section-gap @4xl:w-panel-min @4xl:overflow-y-auto @4xl:border-r @4xl:border-b-0"
          >
            {list}
          </nav>
        )}
        <div data-scroller="" className="relative min-w-0 @4xl:flex-1 @4xl:overflow-y-auto">
          <Page width={width}>{children}</Page>
        </div>
        {aside !== undefined && (
          <aside
            aria-label={asideLabel}
            className="relative flex shrink-0 flex-col gap-section-gap border-t border-line-subtle px-panel-padding py-section-gap @4xl:w-panel-min @4xl:overflow-y-auto @4xl:border-t-0 @4xl:border-l"
          >
            {aside}
          </aside>
        )}
      </div>
    </div>
  );
}

/** One thing to pick in a page's list column: the one shown is raised. Its single child is the link. */
export function PickItem({ active, children }: { readonly active: boolean; readonly children: ReactNode }) {
  return (
    <Slot.Root
      data-slot="pick-item"
      aria-current={active ? "page" : undefined}
      className={cn(
        focusRing,
        "flex flex-col gap-inline-gap rounded-control-lg p-inset-wide text-copy-13 text-text-secondary transition-colors ease-fade",
        active ? "bg-surface-selected" : "hover:bg-surface-hover",
      )}
    >
      {children}
    </Slot.Root>
  );
}

/** The title over a part of a page's list column. */
export function PickTitle({ children }: { readonly children: ReactNode }) {
  return <h2 className="px-inset-wide pb-inline-gap text-label-12 text-text-secondary uppercase not-first:pt-section-gap">{children}</h2>;
}

/** One block of a side column: a small capital title, with an action at its end, and what it holds. */
export function AsideSection({
  title,
  action,
  children,
}: {
  readonly title: string;
  readonly action?: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <section data-slot="aside-section" className="flex flex-col gap-row-gap">
      <div className="flex items-center justify-between gap-row-gap">
        <h2 className="text-label-12 text-text-secondary uppercase">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** One fact of a side column: its name on the left, its value on the right. */
export function AsideFact({ label, children }: { readonly label: ReactNode; readonly children: ReactNode }) {
  return (
    <div data-slot="aside-fact" className="flex items-baseline justify-between gap-row-gap">
      <span className="min-w-0 text-copy-14 text-text-primary">{label}</span>
      <span className="shrink-0 text-label-14 text-text-primary tabular-nums">{children}</span>
    </div>
  );
}
