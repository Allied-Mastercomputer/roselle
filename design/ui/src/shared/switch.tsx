import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/** An on and off toggle. */
export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        focusRing,
        "peer inline-flex h-icon-lg w-control-height shrink-0 items-center rounded-pill border-2 border-transparent transition-colors ease-fade disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-accent-default data-[state=unchecked]:bg-surface-active",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-icon rounded-pill bg-surface-ground shadow-small transition-transform ease-slide data-[state=checked]:translate-x-icon data-[state=unchecked]:translate-x-0"
      />
    </SwitchPrimitive.Root>
  );
}
