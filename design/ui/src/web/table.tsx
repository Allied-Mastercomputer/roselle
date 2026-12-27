import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "../shared/icons";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";

/** A data table that scrolls sideways on narrow screens. */
export function Table({
  className,
  containerClassName,
  ...props
}: ComponentProps<"table"> & { readonly containerClassName?: string }) {
  return (
    <div data-slot="table-container" className={cn("relative w-full overflow-x-auto", containerClassName)}>
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-copy-14", className)}
        {...props}
      />
    </div>
  );
}

/**
 * The table's header rows. `sticky` keeps them in view while the rows scroll; give the table a `containerClassName`
 * with a height and `overflow-auto` so the container is what scrolls.
 */
export function TableHeader({ className, sticky = false, ...props }: ComponentProps<"thead"> & { readonly sticky?: boolean }) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "[&_tr]:border-b [&_tr]:border-line-subtle [&_tr]:hover:bg-transparent",
        sticky && "sticky top-0 z-10 bg-surface-ground",
        className,
      )}
      {...props}
    />
  );
}

/** The table's body rows. */
export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

/** A row. */
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-line-subtle transition-colors hover:bg-surface-hover data-[state=selected]:bg-surface-selected",
        className,
      )}
      {...props}
    />
  );
}

/** A header cell. */
export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-control-height px-inset text-left align-middle text-label-14-strong whitespace-nowrap text-text-secondary",
        className,
      )}
      {...props}
    />
  );
}

/** A cell. */
export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("h-control-lg px-inset py-inset align-middle text-text-primary", className)} {...props} />;
}

/**
 * A header cell that sorts its column: `direction` is the current order of this column (undefined when another
 * column sorts), and `onSort` asks for the next one.
 */
export function TableSortHead({
  direction,
  onSort,
  className,
  children,
}: {
  readonly direction: "ascending" | "descending" | undefined;
  readonly onSort: () => void;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  const Icon = direction === "ascending" ? ArrowUpIcon : direction === "descending" ? ArrowDownIcon : ArrowUpDownIcon;
  return (
    <TableHead aria-sort={direction ?? "none"} className={className}>
      <button
        type="button"
        onClick={onSort}
        className="-mx-inset-tight inline-flex items-center gap-inline-gap rounded-control px-inset-tight transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-line-focus"
      >
        {children}
        <Icon aria-hidden className={cn("size-icon-sm", direction === undefined && "text-text-tertiary")} />
      </button>
    </TableHead>
  );
}
