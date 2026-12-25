import { ChevronRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

const heights = {
  one: "min-h-(--am-phone-row-one)",
  two: "min-h-(--am-phone-row-two)",
  three: "min-h-(--am-phone-row-three)",
};

/**
 * One row of a list, as tall as its lines: the title alone, with a detail under it, or with a line over it too. Text
 * wraps and the row grows. With `onSelect` the whole row is the button and a chevron says it opens something;
 * `selected` marks the current one.
 */
export function ListRow({
  title,
  overline,
  detail,
  leading,
  trailing,
  selected = false,
  onSelect,
}: {
  readonly title: ReactNode;
  /** A short line over the title: where it is from, whose it is. */
  readonly overline?: ReactNode;
  readonly detail?: ReactNode;
  /** An icon, an `Avatar` or a number before the text. */
  readonly leading?: ReactNode;
  /** A value, a state or a control after the text; it takes the chevron's place. */
  readonly trailing?: ReactNode;
  readonly selected?: boolean;
  readonly onSelect?: () => void;
}) {
  const lines = overline && detail ? "three" : overline || detail ? "two" : "one";
  const frame = cn(
    "flex w-full items-center gap-stack-gap px-(--am-phone-margin-compact) py-inset text-left",
    heights[lines],
    selected && "bg-surface-selected",
  );
  const content = (
    <>
      {leading && (
        <span className="flex shrink-0 items-center text-text-secondary [&_svg:not([class*='size-'])]:size-icon-lg">{leading}</span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        {overline && <span className="text-copy-14 text-text-secondary">{overline}</span>}
        <span className="text-body text-text-primary">{title}</span>
        {detail && <span className="text-copy-14 text-text-secondary">{detail}</span>}
      </span>
      {trailing ? (
        <span className="flex shrink-0 items-center text-copy-14 text-text-secondary">{trailing}</span>
      ) : (
        onSelect && <ChevronRightIcon aria-hidden className="size-icon-lg shrink-0 text-text-tertiary" />
      )}
    </>
  );
  if (!onSelect)
    return (
      <div data-slot="list-row" className={frame}>
        {content}
      </div>
    );
  return (
    <button
      type="button"
      data-slot="list-row"
      aria-current={selected ? "true" : undefined}
      onClick={onSelect}
      className={cn(frame, "transition-colors ease-fade active:bg-surface-active", focusRing, "focus-visible:-outline-offset-2")}
    >
      {content}
    </button>
  );
}
