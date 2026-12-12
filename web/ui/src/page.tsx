import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

const pageVariants = cva("mx-auto flex w-full flex-col gap-card-padding p-(--spacing-padding-x) md:p-card-padding", {
  variants: {
    width: {
      full: "",
      chat: "max-w-(--spacing-chat-width)",
      reader: "max-w-(--spacing-reader-measure)",
    },
  },
  defaultVariants: { width: "full" },
});

/** A route's content column; `width` takes the chat or reader measure from the tokens. */
export function Page({
  className,
  width,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof pageVariants>) {
  return <div data-slot="page" className={cn(pageVariants({ width }), className)} {...props} />;
}

/** A page's title and the line under it. */
export function PageHeader({
  title,
  description,
  children,
}: {
  readonly title: string;
  readonly description: string;
  readonly children?: ReactNode;
}) {
  return (
    <header data-slot="page-header" className="flex flex-col gap-inline-gap">
      <h1 className="text-title">{title}</h1>
      <p className="text-body text-muted-foreground">{description}</p>
      {children}
    </header>
  );
}
