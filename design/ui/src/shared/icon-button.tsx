import type { ComponentProps } from "react";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

/**
 * A button that shows only an icon: `label` names it for assistive technology and in its tooltip, which needs a
 * `TooltipProvider` above it.
 */
export function IconButton({
  label,
  variant = "ghost",
  size = "icon",
  ...props
}: Omit<ComponentProps<typeof Button>, "aria-label"> & { readonly label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant={variant} size={size} aria-label={label} {...props} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
