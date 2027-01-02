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
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-disabled mobile:h-(--am-mobile-touch-target)",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-bar w-full grow overflow-hidden rounded-pill bg-(--am-look-slider-ground,var(--am-color-surface-active)) mobile:h-(--am-look-slider-track,var(--am-mobile-slider-track))">
        <SliderPrimitive.Range className="absolute h-full bg-(--am-look-slider-before,var(--am-color-accent-default))" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={label}
          className={cn(
            focusRing,
            "block h-icon w-inset rounded-check bg-surface-ground shadow-small transition-colors disabled:pointer-events-none dark:bg-text-primary",
            "mobile:h-(--am-look-slider-handle-height,var(--am-mobile-slider-handle-height)) mobile:w-(--am-look-slider-handle-width,var(--am-mobile-slider-handle-width)) mobile:rounded-pill mobile:bg-(--am-look-slider-handle,var(--am-color-accent-default)) mobile:shadow-none mobile:ring-(length:--am-look-slider-handle-gap,var(--am-density-inset-tight)) mobile:ring-surface-ground",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
