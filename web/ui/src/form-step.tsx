import type { ReactNode } from "react";

/** One numbered part of a page that is filled in from top to bottom. */
export function FormStep({
  step,
  title,
  children,
}: {
  readonly step: number;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section data-slot="form-step" className="flex gap-row-gap">
      <span
        aria-hidden
        className="flex size-control-sm shrink-0 items-center justify-center rounded-pill border border-line-strong text-label-12 text-text-secondary"
      >
        {step}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-row-gap">
        <h2 className="flex min-h-control-sm items-center text-heading-16 text-text-primary">{title}</h2>
        {children}
      </div>
    </section>
  );
}
