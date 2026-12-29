import { cn } from "../shared/cn";

/** The size of the words, and of the key around them. */
const sizes = {
  small: ["text-label-14-strong", "min-w-control-sm px-inset py-inset-tight"],
  medium: ["text-heading-20", "min-w-control-lg px-inset-wide py-inset-tight"],
  large: ["text-heading-32", "min-w-shell-header px-panel-padding py-inset"],
} as const;

/** What stands around the keys, then a key, then the key that was pressed last. */
const looks = {
  caps: {
    frame: "gap-row-gap",
    key: "rounded-control-lg border-b-4 border-line-input bg-surface-overlay shadow-menu",
    last: "translate-y-hairline-width border-b-2 bg-text-primary text-text-inverse",
  },
  plate: { frame: "rounded-overlay bg-surface-overlay/hover p-inset-tight shadow-menu", key: "", last: "text-text-link" },
  filled: {
    frame: "gap-inline-gap rounded-overlay bg-surface-overlay p-inset shadow-menu",
    key: "rounded-control bg-surface-active",
    last: "bg-text-primary text-text-inverse",
  },
} as const;

/**
 * What was just pressed, over the screen and in the video: `keys` held together, the last one marked, or `text` that was
 * typed. `count` says how often the same was pressed. It has no ground of its own beyond its look and takes no pointer.
 */
export function KeyPress({
  keys = [],
  text,
  count = 1,
  look = "filled",
  size = "medium",
  scale = 1,
}: {
  readonly keys?: readonly string[];
  readonly text?: string;
  readonly count?: number;
  readonly look?: keyof typeof looks;
  readonly size?: keyof typeof sizes;
  /** How many times as large as its size says, for one that is made larger or smaller by hand. */
  readonly scale?: number;
}) {
  const { frame, key, last } = looks[look];
  const [words, room] = sizes[size];
  const cap = cn("inline-flex items-center justify-center whitespace-nowrap text-text-primary", room);
  return (
    <div role="status" data-slot="key-press" style={{ zoom: scale }} className={cn("pointer-events-none inline-flex w-fit items-center", frame, words)}>
      {keys.map((name, index) => (
        <kbd key={name} className={cn("font-sans", cap, key, index === keys.length - 1 && last)}>
          {name}
        </kbd>
      ))}
      {text !== undefined && <span className={cn(cap, look === "caps" && key, "text-text-primary")}>{text}</span>}
      {count > 1 && <span className={cn("px-inset-wide text-text-primary tabular-nums", look === "caps" && "rounded-control-lg bg-surface-overlay shadow-menu")}>× {count}</span>}
    </div>
  );
}
