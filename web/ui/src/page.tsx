import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

const pageVariants = cva("mx-auto flex w-full flex-col gap-region-gap px-panel-padding py-region-gap text-text-primary md:px-card-padding", {
  variants: {
    width: {
      full: "",
      narrow: "max-w-page-narrow",
      page: "max-w-page-width",
      wide: "max-w-page-wide",
      chat: "max-w-chat-width",
      reader: "max-w-reader-measure",
    },
  },
  defaultVariants: { width: "full" },
});

/**
 * A route's content column, centred. `width` is a measure of the tokens: `narrow` for one subject beside a side column,
 * `page` for lists and tables, `wide` for maps, `chat` and `reader` for text.
 */
export function Page({
  className,
  width,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof pageVariants>) {
  return <div data-slot="page" className={cn(pageVariants({ width }), className)} {...props} />;
}

/** A page's title and the line under it, with the page's actions (`children`) at the end of the row. */
export function PageHeader({
  title,
  description,
  children,
}: {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly children?: ReactNode;
}) {
  return (
    <header data-slot="page-header" className="flex flex-wrap items-end justify-between gap-row-gap">
      <div className="flex min-w-0 flex-col gap-inline-gap">
        <h1 className="text-heading-24">{title}</h1>
        {description !== undefined && <p className="text-copy-14 text-text-secondary">{description}</p>}
      </div>
      {children !== undefined && <div className="flex flex-wrap items-center gap-inline-gap">{children}</div>}
    </header>
  );
}
