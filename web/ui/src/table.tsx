import type { ComponentProps } from "react";
import { cn } from "./cn";

/** A data table that scrolls sideways on narrow screens. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-copy-14", className)}
        {...props}
      />
    </div>
  );
}

/** The table's header rows. */
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b [&_tr]:border-line-subtle [&_tr]:hover:bg-transparent", className)} {...props} />;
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
        "h-control-height px-inset text-left align-middle text-copy-14 font-medium whitespace-nowrap text-text-secondary",
        className,
      )}
      {...props}
    />
  );
}

/** A cell. */
export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("h-control-lg px-inset align-middle text-text-primary", className)} {...props} />;
}
