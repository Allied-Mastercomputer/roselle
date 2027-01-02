// Class strings shared by several components, so one look is written once.

/** The keyboard focus ring of a control. */
export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-line-focus";

/**
 * The border and focus of a text field: a hairline like every other, stronger under the pointer, that turns to
 * the focus colour with a soft halo.
 */
export const fieldFrame =
  "border border-line-subtle hover:border-line-strong bg-surface-ground text-text-primary outline-none transition-[color,border-color,box-shadow] ease-fade placeholder:text-text-tertiary focus-visible:border-line-focus focus-visible:ring-3 focus-visible:ring-line-focus/halo disabled:cursor-not-allowed disabled:opacity-disabled aria-invalid:border-status-danger-border aria-invalid:ring-status-danger-fg/halo";

/** The height, corner, text inset and text of a one-line field by size: select and combobox triggers. */
export const fieldSizes = {
  sm: "h-control-sm rounded-control px-control-padding-sm text-copy-13",
  default: "h-control-height rounded-control px-control-padding text-body",
  lg: "h-control-lg rounded-control-lg px-control-padding-lg text-copy-16",
} as const;

/** A field's size. */
export type FieldSize = keyof typeof fieldSizes;

/** The text of a second line: 13px, and 14px inside the mobile layer. */
export const secondaryText =
  "text-[length:var(--am-typography-secondary-font-size)] leading-(--am-typography-secondary-line-height)";

/**
 * The ground of whatever floats above the page. In some themes the ground under the pointer is the very colour of an
 * overlay, so everything inside one takes the stronger ground instead.
 */
export const overlayGround = "bg-surface-overlay [--am-color-surface-hover:var(--am-color-surface-active)]";

/** A floating panel: menus, popovers, select lists. The shadow carries its ring. */
export const floatingPanel = `rounded-overlay ${overlayGround} text-text-primary shadow-menu`;

/** Open and close motion of a floating panel. */
export const floatingMotion =
  "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";

/** One row of a menu or list, without a disabled look: for rows that mark their own disabled state. */
export const menuRowBase =
  "relative flex min-h-control-height cursor-default items-center gap-row-gap rounded-control px-inset text-copy-14 text-text-primary outline-hidden select-none focus:bg-surface-hover data-[highlighted]:bg-surface-hover [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon [&_svg:not([class*='text-'])]:text-text-secondary";

/** One row of a menu or list; a row with the `data-disabled` attribute is dimmed and takes no pointer. */
export const menuRow = `${menuRowBase} data-[disabled]:pointer-events-none data-[disabled]:opacity-disabled`;

/** The scrim behind a modal window. */
export const scrim =
  "fixed inset-0 z-50 bg-surface-scrim data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0";

/** A modal window's frame. */
export const modalFrame =
  `fixed inset-x-padding-x inset-y-0 z-50 m-auto grid h-fit max-w-dialog-width gap-section-gap overflow-hidden rounded-overlay ${overlayGround} p-card-padding text-text-primary shadow-modal duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95`;

/** A modal window's action bar: a sunken strip along its bottom edge. */
export const modalFooter =
  "-mx-card-padding -mb-card-padding flex flex-col-reverse gap-row-gap border-t border-line-subtle bg-surface-sunken px-card-padding py-panel-padding sm:flex-row sm:justify-end";

// Text styles a theme may set for one component alone: each part of the style, and after it the style every other theme has.

/** The name of a place of the bottom navigation that is not shown. */
export const navLabel = "[font-family:var(--am-look-bottom-nav-label-font-family,inherit)] [font-size:var(--am-look-bottom-nav-label-font-size,var(--am-typography-label-12-font-size))] [font-weight:var(--am-look-bottom-nav-label-font-weight,var(--am-typography-label-12-font-weight))] [line-height:var(--am-look-bottom-nav-label-line-height,var(--am-typography-label-12-line-height))] [letter-spacing:var(--am-look-bottom-nav-label-letter-spacing,var(--am-typography-label-12-letter-spacing))]";

/** The name of the place shown. */
export const navLabelOn = "aria-[current=page]:[font-family:var(--am-look-bottom-nav-label-on-font-family,inherit)] aria-[current=page]:[font-size:var(--am-look-bottom-nav-label-on-font-size,var(--am-typography-label-12-strong-font-size))] aria-[current=page]:[font-weight:var(--am-look-bottom-nav-label-on-font-weight,var(--am-typography-label-12-strong-font-weight))] aria-[current=page]:[line-height:var(--am-look-bottom-nav-label-on-line-height,var(--am-typography-label-12-strong-line-height))] aria-[current=page]:[letter-spacing:var(--am-look-bottom-nav-label-on-letter-spacing,var(--am-typography-label-12-strong-letter-spacing))]";

/** The line both names of a place stand in, as high as the higher of them, so every icon stands at one height. */
export const navLine = "min-h-(--line) [--line:max(calc(var(--am-look-bottom-nav-label-font-size,var(--am-typography-label-12-font-size))*var(--am-look-bottom-nav-label-line-height,var(--am-typography-label-12-line-height))),calc(var(--am-look-bottom-nav-label-on-font-size,var(--am-typography-label-12-strong-font-size))*var(--am-look-bottom-nav-label-on-line-height,var(--am-typography-label-12-strong-line-height))))]";

/** The words of a part of a choice. */
export const segmentedLabel = "[font-family:var(--am-look-segmented-label-font-family,inherit)] [font-size:var(--am-look-segmented-label-font-size,var(--am-typography-label-13-font-size))] [font-weight:var(--am-look-segmented-label-font-weight,var(--am-typography-label-13-font-weight))] [line-height:var(--am-look-segmented-label-line-height,var(--am-typography-label-13-line-height))] [letter-spacing:var(--am-look-segmented-label-letter-spacing,var(--am-typography-label-13-letter-spacing))]";

/** The words of a tab along a line that is not chosen. */
export const tabLabel = "group-data-[variant=line]/tabs-list:[font-family:var(--am-look-tabs-label-font-family,inherit)] group-data-[variant=line]/tabs-list:[font-size:var(--am-look-tabs-label-font-size,var(--am-typography-copy-14-font-size))] group-data-[variant=line]/tabs-list:[font-weight:var(--am-look-tabs-label-font-weight,var(--am-typography-copy-14-font-weight))] group-data-[variant=line]/tabs-list:[line-height:var(--am-look-tabs-label-line-height,var(--am-typography-copy-14-line-height))] group-data-[variant=line]/tabs-list:[letter-spacing:var(--am-look-tabs-label-letter-spacing,var(--am-typography-copy-14-letter-spacing))]";

/** The words of the chosen tab along a line. */
export const tabLabelOn = "group-data-[variant=line]/tabs-list:data-[state=active]:[font-family:var(--am-look-tabs-label-on-font-family,inherit)] group-data-[variant=line]/tabs-list:data-[state=active]:[font-size:var(--am-look-tabs-label-on-font-size,var(--am-typography-copy-14-font-size))] group-data-[variant=line]/tabs-list:data-[state=active]:[font-weight:var(--am-look-tabs-label-on-font-weight,var(--am-typography-copy-14-font-weight))] group-data-[variant=line]/tabs-list:data-[state=active]:[line-height:var(--am-look-tabs-label-on-line-height,var(--am-typography-copy-14-line-height))] group-data-[variant=line]/tabs-list:data-[state=active]:[letter-spacing:var(--am-look-tabs-label-on-letter-spacing,var(--am-typography-copy-14-letter-spacing))]";

/** The main line of a row. */
export const rowTitle = "[font-family:var(--am-look-list-row-title-font-family,inherit)] [font-size:var(--am-look-list-row-title-font-size,var(--am-typography-body-font-size))] [font-weight:var(--am-look-list-row-title-font-weight,var(--am-typography-body-font-weight))] [line-height:var(--am-look-list-row-title-line-height,var(--am-typography-body-line-height))] [letter-spacing:var(--am-look-list-row-title-letter-spacing,var(--am-typography-body-letter-spacing))]";

/** The title in the bar of a screen. */
export const screenTitle = "[font-family:var(--am-look-screen-header-title-font-family,inherit)] [font-size:var(--am-look-screen-header-title-font-size,var(--am-typography-heading-16-font-size))] [font-weight:var(--am-look-screen-header-title-font-weight,var(--am-typography-heading-16-font-weight))] [line-height:var(--am-look-screen-header-title-line-height,var(--am-typography-heading-16-line-height))] [letter-spacing:var(--am-look-screen-header-title-letter-spacing,var(--am-typography-heading-16-letter-spacing))]";

/** The words of a button in its usual size, without their weight: a quiet button has its own. */
export const buttonLabel = "[font-family:var(--am-look-button-label-font-family,inherit)] [font-size:var(--am-look-button-label-font-size,var(--am-typography-button-13-font-size))] [line-height:var(--am-look-button-label-line-height,var(--am-typography-button-13-line-height))] [letter-spacing:var(--am-look-button-label-letter-spacing,var(--am-typography-button-13-letter-spacing))]";

/** The weight of those words. */
export const buttonWeight = "[font-weight:var(--am-look-button-label-font-weight,var(--am-typography-button-13-font-weight))]";

/** The words of a button that reads as a link. */
export const buttonLink = "[font-family:var(--am-look-button-link-label-font-family,inherit)] [font-size:var(--am-look-button-link-label-font-size,var(--am-typography-button-13-font-size))] [line-height:var(--am-look-button-link-label-line-height,var(--am-typography-button-13-line-height))] [letter-spacing:var(--am-look-button-link-label-letter-spacing,var(--am-typography-button-13-letter-spacing))] [font-weight:var(--am-look-button-link-label-font-weight,var(--am-typography-button-13-font-weight))]";

/** What is missing from an empty place. */
export const emptyTitle = "[font-family:var(--am-look-empty-state-title-font-family,inherit)] [font-size:var(--am-look-empty-state-title-font-size,var(--am-typography-heading-16-font-size))] [line-height:var(--am-look-empty-state-title-line-height,var(--am-typography-heading-16-line-height))] [letter-spacing:var(--am-look-empty-state-title-letter-spacing,var(--am-typography-heading-16-letter-spacing))] [font-weight:var(--am-look-empty-state-title-font-weight,var(--am-typography-heading-16-font-weight))]";

/** What to do about it. */
export const emptyHint = "[font-family:var(--am-look-empty-state-hint-font-family,inherit)] [font-size:var(--am-look-empty-state-hint-font-size,var(--am-typography-copy-14-font-size))] [line-height:var(--am-look-empty-state-hint-line-height,var(--am-typography-copy-14-line-height))] [letter-spacing:var(--am-look-empty-state-hint-letter-spacing,var(--am-typography-copy-14-letter-spacing))] [font-weight:var(--am-look-empty-state-hint-font-weight,var(--am-typography-copy-14-font-weight))]";

/** The title in the bar of a screen with a way back. */
export const innerTitle = "[font-family:var(--am-look-screen-header-title-inner-font-family,var(--am-look-screen-header-title-font-family,inherit))] [font-size:var(--am-look-screen-header-title-inner-font-size,var(--am-look-screen-header-title-font-size,var(--am-typography-heading-16-font-size)))] [font-weight:var(--am-look-screen-header-title-inner-font-weight,var(--am-look-screen-header-title-font-weight,var(--am-typography-heading-16-font-weight)))] [line-height:var(--am-look-screen-header-title-inner-line-height,var(--am-look-screen-header-title-line-height,var(--am-typography-heading-16-line-height)))] [letter-spacing:var(--am-look-screen-header-title-inner-letter-spacing,var(--am-look-screen-header-title-letter-spacing,var(--am-typography-heading-16-letter-spacing)))]";

/** The lines of a row around its main one. */
export const rowDetail = "[font-family:var(--am-look-list-row-detail-font-family,inherit)] [font-size:var(--am-look-list-row-detail-font-size,var(--am-typography-copy-14-font-size))] [line-height:var(--am-look-list-row-detail-line-height,var(--am-typography-copy-14-line-height))] [letter-spacing:var(--am-look-list-row-detail-letter-spacing,var(--am-typography-copy-14-letter-spacing))] [font-weight:var(--am-look-list-row-detail-font-weight,var(--am-typography-copy-14-font-weight))]";

/** The title over a list. */
export const sectionTitle = "[font-family:var(--am-look-list-section-title-font-family,inherit)] [font-size:var(--am-look-list-section-title-font-size,var(--am-typography-label-14-strong-font-size))] [line-height:var(--am-look-list-section-title-line-height,var(--am-typography-label-14-strong-line-height))] [letter-spacing:var(--am-look-list-section-title-letter-spacing,var(--am-typography-label-14-strong-letter-spacing))] [font-weight:var(--am-look-list-section-title-font-weight,var(--am-typography-label-14-strong-font-weight))]";

/** The title of a sheet. */
export const sheetTitle = "[font-family:var(--am-look-bottom-sheet-title-font-family,inherit)] [font-size:var(--am-look-bottom-sheet-title-font-size,var(--am-typography-heading-20-font-size))] [line-height:var(--am-look-bottom-sheet-title-line-height,var(--am-typography-heading-20-line-height))] [letter-spacing:var(--am-look-bottom-sheet-title-letter-spacing,var(--am-typography-heading-20-letter-spacing))] [font-weight:var(--am-look-bottom-sheet-title-font-weight,var(--am-typography-heading-20-font-weight))]";

/** The words under the title of a sheet. */
export const sheetDescription = "[font-family:var(--am-look-bottom-sheet-description-font-family,inherit)] [font-size:var(--am-look-bottom-sheet-description-font-size,var(--am-typography-body-font-size))] [line-height:var(--am-look-bottom-sheet-description-line-height,var(--am-typography-body-line-height))] [letter-spacing:var(--am-look-bottom-sheet-description-letter-spacing,var(--am-typography-body-letter-spacing))] [font-weight:var(--am-look-bottom-sheet-description-font-weight,var(--am-typography-body-font-weight))]";

/** What is written in a field. */
export const inputText = "[font-family:var(--am-look-input-label-font-family,inherit)] [font-size:var(--am-look-input-label-font-size,var(--am-typography-body-font-size))] [line-height:var(--am-look-input-label-line-height,var(--am-typography-body-line-height))] [letter-spacing:var(--am-look-input-label-letter-spacing,var(--am-typography-body-letter-spacing))] [font-weight:var(--am-look-input-label-font-weight,var(--am-typography-body-font-weight))]";

/** The words shown while nothing is written. */
export const inputPlaceholder = "placeholder:text-(color:--am-look-input-text-placeholder,var(--am-color-text-tertiary)) placeholder:[font-family:var(--am-look-input-placeholder-font-family,inherit)] placeholder:[font-size:var(--am-look-input-placeholder-font-size,var(--am-typography-body-font-size))] placeholder:[line-height:var(--am-look-input-placeholder-line-height,var(--am-typography-body-line-height))] placeholder:[letter-spacing:var(--am-look-input-placeholder-letter-spacing,var(--am-typography-body-letter-spacing))] placeholder:[font-weight:var(--am-look-input-placeholder-font-weight,var(--am-typography-body-font-weight))]";

/** The label over a field. */
export const fieldLabel = "text-label-13 [font-family:var(--am-look-field-label-font-family,inherit)] [font-size:var(--am-look-field-label-font-size,var(--am-typography-label-13-font-size))] [line-height:var(--am-look-field-label-line-height,var(--am-typography-label-13-line-height))] [letter-spacing:var(--am-look-field-label-letter-spacing,var(--am-typography-label-13-letter-spacing))] [font-weight:var(--am-look-field-label-font-weight,var(--am-typography-label-13-font-weight))]";

/** The words under a field. */
export const fieldNote = "[font-family:var(--am-look-field-note-font-family,inherit)] [font-size:var(--am-look-field-note-font-size,var(--am-typography-copy-13-font-size))] [line-height:var(--am-look-field-note-line-height,var(--am-typography-copy-13-line-height))] [letter-spacing:var(--am-look-field-note-letter-spacing,var(--am-typography-copy-13-letter-spacing))] [font-weight:var(--am-look-field-note-font-weight,var(--am-typography-copy-13-font-weight))]";
