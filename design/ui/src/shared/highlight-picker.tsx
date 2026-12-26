import { cn } from "./cn";
import { focusRing } from "./styles";

/** The colours a reader marks a passage with. */
export const highlightColours = ["yellow", "red", "green", "blue"] as const;

/** A colour of a highlight. */
export type HighlightColour = (typeof highlightColours)[number];

const fills = {
  yellow: "bg-(--am-reading-highlight-yellow)",
  red: "bg-(--am-reading-highlight-red)",
  green: "bg-(--am-reading-highlight-green)",
  blue: "bg-(--am-reading-highlight-blue)",
} as const satisfies Record<HighlightColour, string>;

/** The highlight colours in a row, the one in use on a raised ground; a tap picks one, a tap on the one in use takes it off. */
export function HighlightPicker({
  label,
  names,
  value,
  onValueChange,
  className,
}: {
  /** The group's name for assistive technology. */
  readonly label: string;
  /** Each colour's name for assistive technology. */
  readonly names: Readonly<Record<HighlightColour, string>>;
  readonly value?: HighlightColour | undefined;
  readonly onValueChange: (value: HighlightColour | undefined) => void;
  readonly className?: string;
}) {
  return (
    <div role="group" aria-label={label} data-slot="highlight-picker" className={cn("flex items-center gap-inline-gap", className)}>
      {highlightColours.map((colour) => (
        <button
          key={colour}
          type="button"
          aria-label={names[colour]}
          aria-pressed={colour === value}
          onClick={() => {
            onValueChange(colour === value ? undefined : colour);
          }}
          className={cn(
            focusRing,
            "inline-flex size-control-height items-center justify-center rounded-control transition-colors ease-fade hover:bg-surface-hover active:bg-surface-active aria-pressed:bg-surface-active",
          )}
        >
          <span aria-hidden className={cn("size-icon-xl rounded-pill", fills[colour])} />
        </button>
      ))}
    </div>
  );
}
