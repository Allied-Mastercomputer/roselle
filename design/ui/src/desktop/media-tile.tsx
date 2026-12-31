import { CheckIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { Badge } from "../shared/badge";
import { cn } from "../shared/cn";
import { MiddleTruncate } from "../shared/middle-truncate";
import { focusRing } from "../shared/styles";

/**
 * A picture or a recording in a grid: its `media`, a `tag` on it (the kind, the length), its name and a `detail`.
 * With `selected` it is picked and unpicked, marked by a frame and a tick; without it the tile opens or acts at once.
 * A name too long for it is cut in the middle, since files of one kind differ at the end, and is whole in the title.
 * `MediaPlaceholder` is its `media` while there is no picture. `onOpen` is the double click of a tile that is picked by a click, as in a folder.
 */
export function MediaTile({
  media,
  tag,
  badge,
  title,
  detail,
  selected,
  pale = false,
  disabled = false,
  onSelect,
  onOpen,
  onPoint,
}: {
  readonly media: ReactNode;
  readonly tag?: string;
  /** Its state, a small `Badge`, when there is something to know before it is opened. */
  readonly badge?: ReactNode;
  readonly title: string;
  readonly detail?: string;
  readonly selected?: boolean;
  /** What it shows is switched off: the picture steps back, and it can still be pressed. */
  readonly pale?: boolean;
  readonly disabled?: boolean;
  readonly onSelect: () => void;
  readonly onOpen?: () => void;
  /** Pointed at or reached by the keyboard, and left again, as for a picture that moves only then. */
  readonly onPoint?: (over: boolean) => void;
}) {
  return (
    <button
      type="button"
      data-slot="media-tile"
      aria-pressed={selected}
      onClick={onSelect}
      onDoubleClick={onOpen}
      disabled={disabled}
      {...(onPoint && {
        onPointerEnter: () => {
          onPoint(true);
        },
        onPointerLeave: () => {
          onPoint(false);
        },
        onFocus: () => {
          onPoint(true);
        },
        onBlur: () => {
          onPoint(false);
        },
      })}
      className={cn(
        focusRing,
        "group/tile flex min-w-0 flex-col gap-inline-gap rounded-control-lg text-left disabled:pointer-events-none disabled:opacity-disabled",
      )}
    >
      <span className="relative block w-full overflow-hidden rounded-control-lg [&_img]:object-cover">
        <span className="block aspect-(--am-component-media-ratio) w-full bg-surface-sunken text-text-tertiary [&>*]:size-full">
          {pale ? <span className="block opacity-disabled">{media}</span> : media}
        </span>
        <span
          aria-hidden
          className="absolute inset-0 rounded-control-lg border border-line-strong transition-colors ease-fade group-hover/tile:border-line-input group-aria-pressed/tile:border-2 group-aria-pressed/tile:border-accent-default"
        />
        {tag !== undefined && (
          <Badge size="sm" className="absolute bottom-inset left-inset">
            {tag}
          </Badge>
        )}
        {badge !== undefined && <span className="absolute top-inset left-inset flex">{badge}</span>}
        {selected === true && (
          <span
            aria-hidden
            className="absolute top-inset right-inset flex size-icon-lg items-center justify-center rounded-pill bg-accent-default text-text-on-accent"
          >
            <CheckIcon className="size-icon-sm" />
          </span>
        )}
      </span>
      <MiddleTruncate text={title} className="w-full text-label-13-strong text-text-primary" />
      {detail !== undefined && <span className="w-full truncate text-copy-13 text-text-secondary">{detail}</span>}
    </button>
  );
}
/** Stands where a picture is not there yet, or cannot be: an icon in the middle, and `busy` while it is on its way. */
export function MediaPlaceholder({ icon, busy = false }: { readonly icon: ReactNode; readonly busy?: boolean }) {
  return (
    <span data-slot="media-placeholder" aria-busy={busy} className={cn("flex size-full items-center justify-center text-text-tertiary [&_svg]:size-icon-xl", busy && "animate-pulse")}>
      {icon}
    </span>
  );
}
