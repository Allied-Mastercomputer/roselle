import { CheckIcon, MinusIcon } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/** A box that is checked, unchecked or, with `checked="indeterminate"`, part of a set that is partly checked. */
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        focusRing,
        "peer group/check inline-flex size-icon shrink-0 items-center justify-center rounded-check border border-line-input bg-surface-ground text-text-inverse transition-colors ease-fade disabled:cursor-not-allowed disabled:opacity-disabled aria-invalid:border-status-danger-border data-[state=checked]:border-text-primary data-[state=checked]:bg-text-primary data-[state=indeterminate]:border-text-primary data-[state=indeterminate]:bg-text-primary",
        "mobile:relative mobile:size-icon-lg mobile:after:absolute mobile:after:-inset-panel-padding",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        <CheckIcon className="hidden size-icon-sm group-data-[state=checked]/check:block" strokeWidth={3} />
        <MinusIcon className="hidden size-icon-sm group-data-[state=indeterminate]/check:block" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
