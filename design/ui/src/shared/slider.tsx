import { Slider as SliderPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/** A value, or a range with two thumbs when `value` holds two, picked along a track. */
/** `aria-label` names each thumb, which is the control assistive technology reaches. */
export function Slider({
  className,
  value,
  defaultValue,
  "aria-label": label,
  ...props
}: ComponentProps<typeof SliderPrimitive.Root>) {
  const thumbs = (value ?? defaultValue ?? [0]).length;
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      {...(value === undefined ? {} : { value })}
      {...(defaultValue === undefined ? {} : { defaultValue })}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 phone:h-(--am-phone-touch-target)",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-bar w-full grow overflow-hidden rounded-pill bg-surface-active phone:h-(--am-phone-slider-track)">
        <SliderPrimitive.Range className="absolute h-full bg-accent-default" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={label}
          className={cn(
            focusRing,
            "block h-icon w-inset rounded-check bg-surface-ground shadow-small transition-colors disabled:pointer-events-none dark:bg-text-primary",
            "phone:h-(--am-phone-slider-handle-height) phone:w-(--am-phone-slider-handle-width) phone:rounded-pill phone:bg-accent-default phone:shadow-none phone:ring-4 phone:ring-surface-ground",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
