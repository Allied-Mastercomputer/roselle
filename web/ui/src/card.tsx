import type { ComponentProps } from "react";
import { cn } from "./cn";

/** A raised surface grouping related content. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-(--spacing-padding-x) rounded-card border bg-card py-(--spacing-padding-x) text-card-foreground shadow-card",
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
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-row-gap px-(--spacing-padding-x) has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-(--spacing-padding-x)",
        className,
      )}
      {...props}
    />
  );
}

/** The card's title. */
export function CardTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("text-heading", className)} {...props} />;
}

/** A line under the card's title. */
export function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-caption text-muted-foreground", className)}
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
      className={cn("px-(--spacing-padding-x)", className)}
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
        "flex items-center px-(--spacing-padding-x) [.border-t]:pt-(--spacing-padding-x)",
        className,
      )}
      {...props}
    />
  );
}
