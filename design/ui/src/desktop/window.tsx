import { Fragment, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * A window that draws its own frame: a `TitleBar` at the top, `WindowBar`s for what acts on the whole window, and
 * the content between them. The app gives it its size.
 */
export function WindowFrame({
  label,
  className,
  children,
}: {
  /** The window's name for assistive technology. */
  readonly label: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      data-slot="window-frame"
      className={cn("flex size-full min-h-0 flex-col overflow-hidden rounded-overlay bg-surface-ground text-body text-text-primary shadow-modal", className)}
    >
      {children}
    </section>
  );
}

/**
 * A row of controls along an edge of a window: under the title for what changes the view, at the bottom for what is
 * done with it. What stands in `end` goes to the far side, the main act last.
 */
export function WindowBar({
  edge = "top",
  end,
  children,
}: {
  readonly edge?: "top" | "bottom";
  readonly end?: ReactNode;
  readonly children?: ReactNode;
}) {
  return (
    <div
      data-slot="window-bar"
      className={cn(
        "flex shrink-0 items-center gap-stack-gap border-line-subtle px-panel-padding py-inset-wide",
        edge === "top" ? "border-b" : "border-t",
      )}
    >
      {children}
      {end !== undefined && <div className="ml-auto flex shrink-0 items-center gap-row-gap">{end}</div>}
    </div>
  );
}

export interface WindowPlace<Value extends string> {
  readonly value: Value;
  readonly label: string;
  readonly icon?: ReactNode;
  /** Starts a group of places, under this title. */
  readonly heading?: string;
}

/**
 * The places of a window, one under the other along its side, in groups if some have a `heading`. `start` stands above
 * them, such as the sign of the app, and `end` holds the places that belong at the bottom, such as the settings.
 */
export function WindowNav<Value extends string>({
  label,
  items,
  start,
  end = [],
  value,
  onValueChange,
}: {
  /** What the places are, for assistive technology. */
  readonly label: string;
  readonly items: readonly WindowPlace<Value>[];
  readonly start?: ReactNode;
  readonly end?: readonly WindowPlace<Value>[];
  readonly value: Value;
  readonly onValueChange: (value: Value) => void;
}) {
  const place = (item: WindowPlace<Value>) => (
    <Fragment key={item.value}>
      {item.heading !== undefined && <span className="px-control-padding pt-inset-wide pb-inset-tight text-label-12 text-text-tertiary">{item.heading}</span>}
      <button
        type="button"
        aria-current={item.value === value ? "page" : undefined}
        onClick={() => {
          onValueChange(item.value);
        }}
        className={cn(
          focusRing,
          "flex h-control-height shrink-0 items-center gap-row-gap rounded-control px-control-padding text-left text-label-13 text-text-secondary transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary aria-[current=page]:bg-surface-active aria-[current=page]:text-text-primary [&_svg]:size-icon [&_svg]:shrink-0",
        )}
      >
        {item.icon}
        <span className="truncate">{item.label}</span>
      </button>
    </Fragment>
  );
  return (
    <nav
      aria-label={label}
      data-slot="window-nav"
      className="flex w-column-wide shrink-0 flex-col gap-inline-gap overflow-y-auto border-r border-line-subtle p-inset-wide"
    >
      {start}
      {items.map(place)}
      {end.length > 0 && <span className="flex-1" />}
      {end.map(place)}
    </nav>
  );
}
const sides = {
  start: "w-panel-min border-r overflow-y-auto",
  end: "w-panel-min border-l overflow-y-auto",
  bottom: "border-t",
} as const;

/** The middle of a window: a `WindowStage` with `WindowPanel`s beside it. */
export function WindowBody({ children }: { readonly children: ReactNode }) {
  return (
    <div data-slot="window-body" className="flex min-h-0 flex-1">
      {children}
    </div>
  );
}

/** What can be set about the thing in the middle of a window, along one of its sides. */
export function WindowPanel({ side, label, children }: { readonly side: keyof typeof sides; readonly label: string; readonly children: ReactNode }) {
  return (
    <section
      aria-label={label}
      data-slot="window-panel"
      className={cn("flex shrink-0 flex-col gap-section-gap border-line-subtle p-panel-padding", sides[side])}
    >
      {children}
    </section>
  );
}

/** Where a picture or a video is worked on, on a sunken ground; `tools`, a `Toolbar`, floats over its lower edge. */
export function WindowStage({ tools, children }: { readonly tools?: ReactNode; readonly children: ReactNode }) {
  return (
    <div data-slot="window-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-stack-gap bg-surface-sunken p-card-padding">
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">{children}</div>
      {tools}
    </div>
  );
}

/** The picture on a `WindowStage`, as large as it gets in the shape of a screen. */
export function StagePicture({ children }: { readonly children: ReactNode }) {
  return (
    <div data-slot="stage-picture" className="relative aspect-(--am-component-screen-ratio) h-full max-w-full overflow-hidden rounded-overlay">
      {children}
    </div>
  );
}
