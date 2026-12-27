import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

const places = ["top-left", "top", "top-right", "left", "middle", "right", "bottom-left", "bottom", "bottom-right"] as const;

/** One of the nine places of a picture. */
export type Place = (typeof places)[number];

/** Where something stands in the picture, picked on a small screen of nine places. */
export function PlacePicker({
  label,
  names,
  value,
  onValueChange,
}: {
  /** What is being placed, for assistive technology. */
  readonly label: string;
  /** The places by name, for assistive technology and the tooltips. */
  readonly names: Readonly<Record<Place, string>>;
  readonly value: Place;
  readonly onValueChange: (value: Place) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="place-picker"
      className="grid aspect-(--am-component-screen-ratio) w-full grid-cols-3 grid-rows-3 gap-inline-gap rounded-card bg-surface-sunken p-inset shadow-base"
    >
      {places.map((place) => (
        <button
          key={place}
          type="button"
          role="radio"
          aria-checked={place === value}
          aria-label={names[place]}
          title={names[place]}
          onClick={() => {
            onValueChange(place);
          }}
          className={cn(focusRing, "rounded-control bg-surface-active transition-colors ease-fade hover:bg-line-input aria-checked:bg-accent-default")}
        />
      ))}
    </div>
  );
}
