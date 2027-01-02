import { CircleAlertIcon } from "./icons";
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { cn } from "./cn";
import { Label } from "./label";
import { fieldLabel, fieldNote } from "./styles";

/**
 * One control with its label above, a description under it and, when `error` is set, the error in its place. The
 * single child (an input, a select trigger, a textarea) gets the id, `aria-describedby` and `aria-invalid`.
 */
export function Field({
  label,
  description,
  error,
  children,
  className,
}: {
  readonly label: ReactNode;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
  readonly children: ReactElement<Record<string, unknown>>;
  readonly className?: string;
}) {
  const id = useId();
  const below = error ?? description;
  const belowId = below === undefined ? undefined : `${id}-below`;
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        ...(belowId === undefined ? {} : { "aria-describedby": belowId }),
        ...(error === undefined ? {} : { "aria-invalid": true }),
      })
    : children;
  return (
    <div data-slot="field" className={cn("flex flex-col gap-(--am-look-field-gap,var(--am-density-inline-gap))", className)}>
      <Label htmlFor={id} className={`text-(color:--am-look-field-text,var(--am-color-text-secondary)) ${fieldLabel}`}>
        {label}
      </Label>
      {control}
      {below !== undefined && (
        <p
          id={belowId}
          className={cn(
            "flex items-center gap-inline-gap",
            fieldNote,
            error === undefined ? "text-(color:--am-look-field-text-note,var(--am-color-text-secondary))" : "text-status-danger-fg",
          )}
        >
          {error !== undefined && <CircleAlertIcon aria-hidden className="size-icon-sm shrink-0" />}
          {below}
        </p>
      )}
    </div>
  );
}
