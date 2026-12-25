import { CircleAlertIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/** What went wrong, said in one red line under or beside what it concerns; `label` names the place in bold first. */
export function ErrorText({
  label,
  className,
  children,
  ...props
}: ComponentProps<"p"> & { readonly label?: ReactNode }) {
  return (
    <p
      data-slot="error-text"
      role="alert"
      className={cn("flex items-center gap-inline-gap text-copy-14 text-status-danger-fg", className)}
      {...props}
    >
      <CircleAlertIcon aria-hidden className="size-icon shrink-0" />
      <span>
        {label !== undefined && <span className="mr-inline-gap text-label-14-strong">{label}</span>}
        {children}
      </span>
    </p>
  );
}
