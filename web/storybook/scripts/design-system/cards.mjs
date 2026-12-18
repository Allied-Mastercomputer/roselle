// How each component's preview card shows: the row height in px at the cards' layout width, and for an overlay that
// covers the frame, the one story shown. `node scripts/design-system/look.mjs` measures the in-flow heights.

/** The layout width of every card, in px; the page scales a card down to fit. */
export const cardWidth = 720;

export const cards = {
  AlertDialog: { height: 280 },
  Badge: { height: 120 },
  Button: { height: 272 },
  Card: { height: 328 },
  Collapsible: { height: 256 },
  Command: { height: 304 },
  CommandDialog: { height: 400 },
  Dialog: { height: 300 },
  DropdownMenu: { height: 400 },
  EmptyState: { height: 320 },
  IconButton: { height: 96 },
  Input: { height: 232 },
  Markdown: { height: 776 },
  Page: { height: 576 },
  Popover: { height: 200 },
  Progress: { height: 136 },
  ScrollArea: { height: 376 },
  SectionHeader: { height: 184 },
  Select: { height: 208, stories: ["Open"] },
  Separator: { height: 120 },
  Sheet: { height: 400, stories: ["Right"] },
  Skeleton: { height: 128 },
  Switch: { height: 136 },
  Table: { height: 216 },
  Tabs: { height: 128 },
  Textarea: { height: 272 },
  Toaster: { height: 280 },
  Tooltip: { height: 136 },
};
