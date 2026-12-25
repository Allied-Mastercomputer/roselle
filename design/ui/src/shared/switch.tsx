import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/**
 * An on and off toggle. On a phone it is larger, its handle grows when on and under the finger, and it sits at the end
 * of a row that turns with it (`SwitchRow`).
 */
export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        focusRing,
        "group/switch peer relative inline-flex h-icon-lg w-control-height shrink-0 items-center rounded-pill border-2 border-transparent transition-colors ease-fade disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-accent-default data-[state=unchecked]:bg-surface-active",
        "phone:h-(--am-phone-switch-height) phone:w-(--am-phone-switch-width) phone:after:absolute phone:after:-inset-y-inset phone:after:inset-x-0 phone:data-[state=unchecked]:border-line-input",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-icon rounded-pill bg-surface-ground shadow-small transition-transform ease-slide data-[state=checked]:translate-x-[calc(var(--am-density-control-height)-var(--am-density-icon)-var(--am-border-width-focus)*2)] data-[state=unchecked]:translate-x-0",
          "phone:flex phone:aspect-square phone:h-full phone:w-auto phone:items-center phone:justify-center phone:bg-transparent phone:shadow-none phone:data-[state=checked]:translate-x-[calc(var(--am-phone-switch-width)-var(--am-phone-switch-height))]",
          "phone:before:size-(--am-phone-switch-handle-off) phone:before:rounded-pill phone:before:bg-text-tertiary phone:before:transition-[width,height] phone:before:ease-fade phone:data-[state=checked]:before:size-(--am-phone-switch-handle-on) phone:data-[state=checked]:before:bg-text-on-accent phone:group-active/switch:before:size-(--am-phone-switch-handle-pressed)",
        )}
      />
    </SwitchPrimitive.Root>
  );
}
