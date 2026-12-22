import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/**
 * Related controls in one framed group: the legend and a line under it, the controls, and a sunken footer for a hint
 * and the actions. `disabled` turns every control inside off at once.
 */
export function Fieldset({
  legend,
  description,
  footer,
  className,
  children,
  ...props
}: ComponentProps<"fieldset"> & {
  readonly legend: ReactNode;
  readonly description?: ReactNode;
  readonly footer?: ReactNode;
}) {
  return (
    <fieldset
      data-slot="fieldset"
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-card bg-surface-ground text-text-primary shadow-card disabled:opacity-80",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-section-gap p-card-padding">
        <div className="flex flex-col gap-inline-gap">
          <legend className="float-left w-full text-heading-20">{legend}</legend>
          {description !== undefined && <p className="clear-left text-copy-14 text-text-secondary">{description}</p>}
        </div>
        {children}
      </div>
      {footer !== undefined && (
        <div className="flex items-center gap-row-gap border-t border-line-subtle bg-surface-sunken px-card-padding py-panel-padding text-copy-14 text-text-secondary">
          {footer}
        </div>
      )}
    </fieldset>
  );
}
