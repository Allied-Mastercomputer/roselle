import { CheckIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "../shared/badge";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * A picture or a recording in a grid: its `media`, a `tag` on it (the kind, the length), its name and a `detail`.
 * With `selected` it is picked and unpicked, marked by a frame and a tick; without it the tile opens or acts at once.
 * `onOpen` is the double click of a tile that is picked by a click, as in a folder.
 */
export function MediaTile({
  media,
  tag,
  title,
  detail,
  selected,
  onSelect,
  onOpen,
}: {
  readonly media: ReactNode;
  readonly tag?: string;
  readonly title: string;
  readonly detail?: string;
  readonly selected?: boolean;
  readonly onSelect: () => void;
  readonly onOpen?: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="media-tile"
      aria-pressed={selected}
      onClick={onSelect}
      onDoubleClick={onOpen}
      className={cn(focusRing, "group/tile flex min-w-0 flex-col gap-inline-gap rounded-control-lg text-left")}
    >
      <span className="relative block w-full overflow-hidden rounded-control-lg [&_img]:object-cover">
        <span className="block aspect-(--am-component-media-ratio) w-full [&>*]:size-full">{media}</span>
        <span
          aria-hidden
          className="absolute inset-0 rounded-control-lg border border-line-strong transition-colors ease-fade group-hover/tile:border-line-input group-aria-pressed/tile:border-2 group-aria-pressed/tile:border-accent-default"
        />
        {tag !== undefined && (
          <Badge size="sm" className="absolute bottom-inset left-inset">
            {tag}
          </Badge>
        )}
        {selected === true && (
          <span
            aria-hidden
            className="absolute top-inset right-inset flex size-icon-lg items-center justify-center rounded-pill bg-accent-default text-text-on-accent"
          >
            <CheckIcon className="size-icon-sm" />
          </span>
        )}
      </span>
      <span className="w-full truncate text-label-13-strong text-text-primary">{title}</span>
      {detail !== undefined && <span className="w-full truncate text-copy-13 text-text-secondary">{detail}</span>}
    </button>
  );
}
