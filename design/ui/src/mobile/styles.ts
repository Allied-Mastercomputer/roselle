// Class strings shared by the rows and groups of a phone.

/** A group of rows set in from the screen's edges on one rounded surface, set apart from a sheet too. */
export const rowGroup = "flex flex-col overflow-hidden rounded-overlay [--first-rule:0px] bg-surface-raised in-data-[slot=bottom-sheet]:bg-surface-sunken";

/** The holder of one row: a hairline over every row but the first, starting where the row's text starts; a theme may set its width and its start, and one over the first row of a list from edge to edge. */
export const rowHolder =
  "relative [--rule-start:var(--am-look-list-row-padding,var(--am-mobile-margin-compact))] [--rule:var(--am-look-list-row-rule-width,var(--am-component-hairline-width))] first:[--rule:var(--first-rule,var(--am-look-list-row-rule-first,0px))] before:pointer-events-none before:absolute before:top-0 before:right-0 before:left-(--am-look-list-row-rule-start,var(--rule-start)) before:z-1 before:h-(--rule) before:bg-line-subtle has-data-[slot=row-leading]:[--rule-start:calc(var(--am-look-list-row-padding,var(--am-mobile-margin-compact))+var(--am-mobile-row-icon)+var(--am-look-list-row-gap,var(--am-density-stack-gap)))] has-[[data-slot=row-leading]_[data-slot=avatar]]:[--rule-start:calc(var(--am-look-list-row-padding,var(--am-mobile-margin-compact))+var(--am-mobile-avatar)+var(--am-look-list-row-gap,var(--am-density-stack-gap)))]";

/** What a row that answers a tap adds: the pressed colour and the focus ring inside its edges. */
export const rowPress =
  "cursor-pointer outline-none transition-colors ease-fade active:bg-surface-active focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-line-focus has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:-outline-offset-2 has-focus-visible:outline-line-focus disabled:pointer-events-none disabled:opacity-disabled has-disabled:pointer-events-none";
