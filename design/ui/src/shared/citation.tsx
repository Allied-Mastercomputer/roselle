import { Popover as PopoverPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { floatingPanel, focusRing } from "./styles";

const marker =
  "inline-flex h-icon min-w-icon shrink-0 items-center justify-center rounded-control bg-surface-selected px-inset-tight font-mono text-label-12-mono text-text-secondary";

/**
 * A numbered mark after a claim in an answer; pressed, it shows the source: its `title`, where it is (`detail`: a
 * path and line, an address) and an excerpt.
 */
export function Citation({
  index,
  title,
  detail,
  children,
}: {
  readonly index: number;
  readonly title: string;
  readonly detail?: string;
  readonly children?: ReactNode;
}) {
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger
        data-slot="citation"
        aria-label={`${String(index)} ${title}`}
        className={cn(
          focusRing,
          marker,
          "mx-hairline-width align-text-top transition-colors ease-fade hover:bg-surface-active hover:text-text-primary",
        )}
      >
        {index}
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          sideOffset={6}
          className={cn(
            floatingPanel,
            "z-50 flex w-popover-width flex-col gap-inline-gap p-inset-wide data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
          )}
        >
          <span className="text-label-13 text-text-primary">{title}</span>
          {detail !== undefined && <span className="truncate font-mono text-label-12-mono text-text-tertiary">{detail}</span>}
          {children !== undefined && <p className="mt-inset-tight text-copy-13 text-text-secondary">{children}</p>}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/** The sources an answer used, as a titled list. */
export function SourceList({
  title,
  children,
  className,
}: {
  readonly title: string;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <div data-slot="source-list" className={cn("flex flex-col gap-inline-gap", className)}>
      <span className="px-inset text-label-12 text-text-tertiary">{title}</span>
      <ol className="flex flex-col gap-hairline-width">{children}</ol>
    </div>
  );
}

/** One source in a `SourceList`, with the number its citations carry; `onSelect` opens it. */
export function Source({
  index,
  title,
  detail,
  onSelect,
}: {
  readonly index: number;
  readonly title: string;
  readonly detail?: string;
  readonly onSelect?: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          focusRing,
          "flex h-control-sm w-full items-center gap-row-gap rounded-control px-inset text-left transition-colors ease-fade hover:bg-surface-hover",
        )}
      >
        <span className={marker}>{index}</span>
        <span className="min-w-0 flex-1 truncate text-copy-13 text-text-primary">{title}</span>
        {detail !== undefined && <span className="max-w-field-narrow truncate font-mono text-label-12-mono text-text-tertiary">{detail}</span>}
      </button>
    </li>
  );
}
