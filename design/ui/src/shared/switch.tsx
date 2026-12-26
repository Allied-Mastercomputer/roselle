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
        "group/switch peer relative inline-flex h-icon-lg w-control-height shrink-0 items-center rounded-pill border-2 border-transparent transition-colors ease-fade disabled:cursor-not-allowed disabled:opacity-disabled data-[state=checked]:bg-accent-default data-[state=unchecked]:bg-surface-active",
        "mobile:h-(--am-mobile-switch-height) mobile:w-(--am-mobile-switch-width) mobile:after:absolute mobile:after:-inset-y-inset mobile:after:inset-x-0 mobile:data-[state=unchecked]:border-line-input",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-icon rounded-pill bg-surface-ground shadow-small transition-transform ease-slide data-[state=checked]:translate-x-[calc(var(--am-density-control-height)-var(--am-density-icon)-var(--am-border-width-focus)*2)] data-[state=unchecked]:translate-x-0",
          "mobile:flex mobile:aspect-square mobile:h-full mobile:w-auto mobile:items-center mobile:justify-center mobile:bg-transparent mobile:shadow-none mobile:data-[state=checked]:translate-x-[calc(var(--am-mobile-switch-width)-var(--am-mobile-switch-height))]",
          "mobile:before:size-(--am-mobile-switch-handle-off) mobile:before:rounded-pill mobile:before:bg-text-tertiary mobile:before:transition-[width,height] mobile:before:ease-fade mobile:data-[state=checked]:before:size-(--am-mobile-switch-handle-on) mobile:data-[state=checked]:before:bg-text-on-accent mobile:group-active/switch:before:size-(--am-mobile-switch-handle-pressed)",
        )}
      />
    </SwitchPrimitive.Root>
  );
}
