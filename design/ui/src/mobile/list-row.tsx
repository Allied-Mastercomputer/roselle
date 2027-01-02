import { ChevronRightIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { rowDetail, rowTitle } from "../shared/styles";
import { rowPress } from "./styles";

/** What every row of a list can say. */
export interface RowText {
  readonly title: ReactNode;
  /** A short line over the title: where it is from, whose it is. */
  readonly overline?: ReactNode;
  readonly detail?: ReactNode;
  /** An icon, an `Avatar` or a number before the text. */
  readonly leading?: ReactNode;
}

const heights = {
  one: "min-h-(--am-look-list-row-height,var(--am-mobile-row-one))",
  two: "min-h-(--am-look-list-row-height-two,var(--am-mobile-row-two))",
  three: "min-h-(--am-mobile-row-three)",
};

/** The classes of a row's frame, as tall as its lines. */
export function rowFrame({ overline, detail }: Pick<RowText, "overline" | "detail">) {
  const lines = overline && detail ? "three" : overline || detail ? "two" : "one";
  return `flex w-full items-center gap-(--am-look-list-row-gap,var(--am-density-stack-gap)) px-(--am-look-list-row-padding,var(--am-mobile-margin-compact)) py-inset text-left ${heights[lines]}`;
}

/** The leading mark and the lines of text of a row. */
export function RowBody({ title, overline, detail, leading }: RowText) {
  return (
    <>
      {leading && (
        <span
          data-slot="row-leading"
          className="flex min-w-(--am-mobile-row-icon) shrink-0 items-center justify-center text-(color:--am-look-list-row-icon,var(--am-color-text-secondary)) [&>svg]:size-(--am-mobile-row-icon)"
        >
          {leading}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        {overline && <span className={`text-(color:--am-look-list-row-text-detail,var(--am-color-text-secondary)) ${rowDetail}`}>{overline}</span>}
        <span className={`text-(color:--am-look-list-row-text,var(--am-color-text-primary)) ${rowTitle}`}>{title}</span>
        {detail && <span className={`text-(color:--am-look-list-row-text-detail,var(--am-color-text-secondary)) ${rowDetail}`}>{detail}</span>}
      </span>
    </>
  );
}

/**
 * One row of a list, as tall as its lines: the title alone, with a detail under it, or with a line over it too. Text
 * wraps and the row grows. With `onSelect` the whole row is the button; a chevron says it opens another screen, and
 * `opens={false}` drops it for a row that acts at once. `current` marks the place being shown; one choice of
 * several is a `ChoiceRow`.
 */
export function ListRow({
  title,
  overline,
  detail,
  leading,
  trailing,
  current = false,
  opens = true,
  onSelect,
}: RowText & {
  /** A value or a state after the text, before the chevron; a control when the row itself is no button. */
  readonly trailing?: ReactNode;
  readonly current?: boolean;
  readonly opens?: boolean;
  readonly onSelect?: () => void;
}) {
  const frame = cn(rowFrame({ overline, detail }), current && "bg-surface-selected");
  const content = (
    <>
      <RowBody title={title} overline={overline} detail={detail} leading={leading} />
      {trailing && <span className={`flex shrink-0 items-center text-(color:--am-look-list-row-text-detail,var(--am-color-text-secondary)) ${rowDetail}`}>{trailing}</span>}
      {onSelect && opens && (
        <ChevronRightIcon aria-hidden className="-mr-inset-tight ml-(--pull) [--pull:calc(var(--am-look-list-row-gap-end,var(--am-look-list-row-gap,var(--am-density-stack-gap)))-var(--am-look-list-row-gap,var(--am-density-stack-gap)))] size-(--am-look-list-row-chevron-size,var(--am-density-icon-lg)) shrink-0 text-(--am-look-list-row-chevron,var(--am-color-text-tertiary))" />
      )}
      {trailing && !(onSelect && opens) && (
        <span aria-hidden className="-mr-inset-tight ml-(--pull) hidden [--pull:calc(var(--am-look-list-row-gap-end,var(--am-look-list-row-gap,var(--am-density-stack-gap)))-var(--am-look-list-row-gap,var(--am-density-stack-gap)))] size-(--am-look-list-row-chevron-size,var(--am-density-icon-lg)) shrink-0 in-data-[aligned]:block" />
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
      aria-current={current ? "true" : undefined}
      onClick={onSelect}
      className={cn(frame, rowPress)}
    >
      {content}
    </button>
  );
}
