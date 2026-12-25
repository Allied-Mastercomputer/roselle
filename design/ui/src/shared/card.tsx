import type { ComponentProps } from "react";
import { cn } from "./cn";

/** A raised surface grouping related content. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-section-gap overflow-hidden rounded-card bg-surface-ground pt-card-padding text-text-primary shadow-card not-has-[[data-slot=card-footer]]:pb-card-padding",
        className,
      )}
      {...props}
    />
  );
}

/** The card's title row, with room for an action at the end. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-inline-gap px-card-padding has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-section-gap",
        className,
      )}
      {...props}
    />
  );
}

/** The card's title. */
export function CardTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("text-heading-16", className)} {...props} />;
}

/** A line under the card's title. */
export function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-copy-14 text-text-secondary", className)}
      {...props}
    />
  );
}

/** An action at the end of the card's header. */
export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

/** The card's body. */
export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-card-padding text-copy-14", className)}
      {...props}
    />
  );
}

/** The card's closing row. */
export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "mt-auto flex items-center gap-row-gap border-t border-line-subtle bg-surface-sunken px-card-padding py-panel-padding",
        className,
      )}
      {...props}
    />
  );
}
