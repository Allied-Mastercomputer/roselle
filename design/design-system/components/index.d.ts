// The components on `window.Allied`, typed for reading: the bundle is plain JavaScript over the page's React.
// Generated from @allied/ui; edit the components there.
import type * as React from "react";

// action-ring

/**
 * The edge of the screen half a ring stands on; it opens away from it.
 */
export declare const RingEdge: any;

export declare const RingAction: any;

/**
 * The action that lies in the direction of a pointer `x` and `y` away from the centre, however far it is; nothing while the
 * pointer has hardly moved.
 */
export declare const ringActionAt: (x: number, y: number, reach: number, count: number, edge?: RingEdge) => number | undefined;

/**
 * Up to eight actions on a band around the pointer, each in a direction of its own, so the hand learns them: a flick and let
 * go, or a press. The direction alone counts, not how far the pointer goes. The middle is a mirror: it shows what the action
 * pointed at is about to take, and with nothing pointed at it is the one act that is always there. The words stand outside,
 * always in the same place. Near an `edge` of the screen it is half a ring. Each action carries its number: that key chooses it at once, with no pointer; the arrow keys go
 * round, Enter chooses.
 */
export interface ActionRingProps {
  /**
   * The ring's name for assistive technology.
   */
  label: string;
  actions: readonly RingAction[];
  centre: Pick<RingAction, "label" | "icon" | "detail">;
  edge?: RingEdge;
  /**
   * The pointer chooses by its direction wherever it is; off in a ring that is part of a page, where only a press counts.
   * @default true
   */
  follows?: boolean;
  /**
   * The action pointed at; none is the middle.
   */
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
  /**
   * An action is chosen; none is the middle.
   */
  onSelect: (value: string | undefined) => void;
  /**
   * Escape, or whatever else puts it away with nothing chosen.
   */
  onClose?: () => void;
}
export declare function ActionRing(props: ActionRingProps): React.JSX.Element;

// action-tile

/**
 * One of the few things a window is opened for, as a tall button: its icon and name, with the key that does it from
 * anywhere in `hint`. One tile of a row is `primary`; `live` colours the icon of one that starts a recording.
 */
export interface ActionTileProps {
  icon: ReactNode;
  label: string;
  hint?: string;
  /**
   * @default false
   */
  primary?: boolean;
  /**
   * @default false
   */
  live?: boolean;
  onClick: () => void;
}
export declare function ActionTile(props: ActionTileProps): React.JSX.Element;

// around

/**
 * Puts bars around `part` of what it fills. Each is measured first, so nothing leaves the screen: the tools stand at the
 * right, or else at the left, or else inside at the right; the bar of the last acts stands below, or else above, or else
 * inside at the bottom, and never over the tools.
 */
export interface AroundProps {
  part: Box;
  /**
   * The tools, an upright bar.
   */
  beside?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * What ends the work, and under it what is in hand.
   */
  below?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * A few words at the upper left corner, such as how large the part is.
   */
  above?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function Around(props: AroundProps): React.JSX.Element;

// camera-bubble

/**
 * The person's own camera over the screen, from the moment it is switched on until the recording ends: what is seen here
 * is what the video shows. `state` stands in for the picture while there is none, or over it while the recording is
 * paused. `tools`, a `Toolbar`, stands above it while it is pointed at. The app moves it with the pointer.
 */
export interface CameraBubbleProps {
  /**
   * @default "round"
   */
  shape?: "round" | "square" | "wide";
  /**
   * @default "default"
   */
  size?: "small" | "default" | "large";
  picture?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  state?: { readonly icon: ReactNode; readonly label: string; readonly tone?: "neutral" | "warning"; readonly action?: ReactNode; };
  tools?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function CameraBubble(props: CameraBubbleProps): React.JSX.Element;

// choice-tile

/**
 * One of two or three answers to the first question of a window, large enough to be read at a glance: an icon, a name
 * and a `detail`. `wide` puts the icon before the words, for a second question that weighs less.
 */
export interface ChoiceTileProps {
  icon: ReactNode;
  label: string;
  detail?: string;
  selected: boolean;
  /**
   * @default false
   */
  wide?: boolean;
  /**
   * @default false
   */
  disabled?: boolean;
  onSelect: () => void;
}
export declare function ChoiceTile(props: ChoiceTileProps): React.JSX.Element;

// count-badge

/**
 * The number of a picture among others, in the `colour` and `ink` the app marks with: the same in every theme.
 */
export interface CountBadgeProps {
  value: number;
  /**
   * The ground and the digits, as CSS writes a colour.
   */
  colour: string;
  ink: string;
}
export declare function CountBadge(props: CountBadgeProps): React.JSX.Element;

// countdown

/**
 * The seconds left before something starts, over the middle of what it is about to happen to.
 */
export interface CountdownProps {
  value: number;
}
export declare function Countdown(props: CountdownProps): React.JSX.Element;

// edge-tab

/**
 * A thin line that stays on an `edge` of the screen while the app has no window. Only the line itself
 * answers to the pointer, so nothing beside it is covered; pointed at, it grows into a tab with the app's mark. When the
 * pointer rests there with no button held, or presses, the app puts something in its place, such as half an `ActionRing`. The app moves it along
 * the edges, from `onPointerDown` on.
 */
export interface EdgeTabProps extends React.ComponentPropsWithRef<"button"> {
  edge: RingEdge;
  /**
   * The app's own mark.
   */
  icon: ReactNode;
  label: string;
}
export declare function EdgeTab(props: EdgeTabProps): React.JSX.Element;

// floating-card

/**
 * A card that stands in a corner of the screen, over every window, for something just made: its picture, its name with a
 * `detail`, and what can be done with it. It asks nothing and can be left alone; the app decides when it goes.
 */
export interface FloatingCardProps {
  /**
   * The picture; it takes the card's full width.
   */
  media?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  title: string;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * A choice the card carries, above its actions.
   */
  children?: React.ReactNode;
  /**
   * Small buttons, the main one first.
   */
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  closeLabel?: string;
  /**
   * Closes the card; without it the card stays until the app takes it away.
   */
  onClose?: () => void;
}
export declare function FloatingCard(props: FloatingCardProps): React.JSX.Element;

// key-press

/**
 * What was just pressed, over the screen and in the video: `keys` held together, the last one marked, or `text` that was
 * typed. `count` says how often the same was pressed. It has no ground of its own beyond its look and takes no pointer.
 */
export interface KeyPressProps {
  /**
   * @default []
   */
  keys?: readonly string[];
  text?: string;
  /**
   * @default 1
   */
  count?: number;
  /**
   * @default "filled"
   */
  look?: "caps" | "plate" | "filled";
  /**
   * @default "medium"
   */
  size?: "small" | "large" | "medium";
  /**
   * How many times as large as its size says, for one that is made larger or smaller by hand.
   * @default 1
   */
  scale?: number;
}
export declare function KeyPress(props: KeyPressProps): React.JSX.Element;

// layer-row

/**
 * One thing on a sheet, in the order they lie on each other: its name picks it, and it can be hidden and held fast.
 */
export interface LayerRowProps {
  icon: ReactNode;
  name: string;
  selected: boolean;
  shown: boolean;
  /**
   * It is seen, but cannot be moved or changed by accident.
   */
  locked: boolean;
  /**
   * The names of the two buttons, for assistive technology.
   */
  shownLabel: string;
  lockedLabel: string;
  onSelect: () => void;
  onShownChange: (shown: boolean) => void;
  onLockedChange: (locked: boolean) => void;
}
export declare function LayerRow(props: LayerRowProps): React.JSX.Element;

// layout-picker

/**
 * One way several things stand on a sheet.
 */
export declare const LayoutOption: any;

/**
 * One way of a few to arrange things, each shown as a small sheet of what it does.
 */
export interface LayoutPickerProps {
  /**
   * What is arranged, for assistive technology.
   */
  label: string;
  options: readonly LayoutOption[];
  value: string;
  onValueChange: (value: string) => void;
}
export declare function LayoutPicker(props: LayoutPickerProps): React.JSX.Element;

// loupe

/**
 * The magnifier beside the pointer while a region is picked: the screen around the pointer in `media`, with a cross on
 * the very point, and its `reading` under it, such as the place or the colour.
 */
export interface LoupeProps {
  media: ReactNode;
  reading: string;
}
export declare function Loupe(props: LoupeProps): React.JSX.Element;

// mark-handles

/**
 * One place a mark is taken hold of, in the pixels of the picture it stands on.
 */
export declare const MarkHandle: any;

export declare const MarkBounds: any;

/**
 * The four corners, for a mark whose size changes as a whole, such as words.
 */
export declare const cornerHandles: ({ x, y, width, height }: MarkBounds) => readonly MarkHandle[];

/**
 * The four corners and then the middle of each side, for a box.
 */
export declare const boxHandles: (bounds: MarkBounds) => readonly MarkHandle[];

/**
 * The handle that turns a mark, outside its upper right corner, where it covers nothing of it; it comes after the others.
 */
export declare const turnHandle: ({ x, y, width }: MarkBounds) => MarkHandle;

/**
 * The two ends of a line or an arrow.
 */
export declare const lineHandles: (from: { readonly x: number; readonly y: number; }, to: { readonly x: number; readonly y: number; }) => readonly MarkHandle[];

/**
 * Around the mark that is chosen on a picture: an `outline` for one with a body, and its handles. The app draws the mark,
 * and is told which handle was taken hold of; the mark itself is moved by its body. Each handle is easier to hit than it
 * looks. While it is `moving` only the outline is left. The keyboard has ways of its own, so a screen reader hears nothing of them.
 */
export interface MarkHandlesProps {
  outline?: MarkBounds;
  handles: readonly MarkHandle[];
  /**
   * How far the mark is turned around its middle, in degrees; the handles are given as if it were not.
   * @default 0
   */
  turned?: number;
  /**
   * It is being drawn, moved or resized: nothing stands in the way of seeing it.
   * @default false
   */
  moving?: boolean;
  /**
   * Lines shown while the mark is dragged and stands in line with another one.
   * @default []
   */
  guides?: readonly { readonly axis: "x" | "y"; readonly at: number; }[];
  onGrab: (index: number, event: PointerEvent<HTMLSpanElement>) => void;
}
export declare function MarkHandles(props: MarkHandlesProps): React.JSX.Element;

// media-tile

/**
 * A picture or a recording in a grid: its `media`, a `tag` on it (the kind, the length), its name and a `detail`.
 * With `selected` it is picked and unpicked, marked by a frame and a tick; without it the tile opens or acts at once.
 * A name too long for it is cut in the middle, since files of one kind differ at the end, and is whole in the title.
 * `MediaPlaceholder` is its `media` while there is no picture. `onOpen` is the double click of a tile that is picked by a click, as in a folder.
 */
export interface MediaTileProps {
  media: ReactNode;
  tag?: string;
  /**
   * Its state, a small `Badge`, when there is something to know before it is opened.
   */
  badge?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  title: string;
  detail?: string;
  selected?: boolean;
  /**
   * What it shows is switched off: the picture steps back, and it can still be pressed.
   * @default false
   */
  pale?: boolean;
  /**
   * @default false
   */
  disabled?: boolean;
  onSelect: () => void;
  onOpen?: () => void;
  /**
   * Pointed at or reached by the keyboard, and left again, as for a picture that moves only then.
   */
  onPoint?: (over: boolean) => void;
}
export declare function MediaTile(props: MediaTileProps): React.JSX.Element;

/**
 * Stands where a picture is not there yet, or cannot be: an icon in the middle, and `busy` while it is on its way.
 */
export interface MediaPlaceholderProps {
  icon: ReactNode;
  /**
   * @default false
   */
  busy?: boolean;
}
export declare function MediaPlaceholder(props: MediaPlaceholderProps): React.JSX.Element;

// menu

/**
 * What can be done here, one `MenuItem` under the other: the menu of a right click, of the app's mark in the tray, or
 * of a tool that holds more. The app opens it at the pointer or beside the tool, and shuts it.
 */
export interface MenuProps {
  label: string;
  children: React.ReactNode;
}
export declare function Menu(props: MenuProps): React.JSX.Element;

/**
 * The name of the items under it.
 */
export interface MenuTitleProps {
  children: React.ReactNode;
}
export declare function MenuTitle(props: MenuTitleProps): React.JSX.Element;

/**
 * The line between two groups of a menu.
 */
export interface MenuSeparatorProps {}
export declare function MenuSeparator(props: MenuSeparatorProps): React.JSX.Element;

/**
 * One line of a `Menu`. `checked` makes it a choice that is on or off; `danger` marks one that takes something away.
 */
export interface MenuItemProps {
  icon?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  label: string;
  /**
   * What it is set to, or why it cannot be used now.
   */
  detail?: string;
  /**
   * @default []
   */
  keys?: readonly string[];
  checked?: boolean;
  /**
   * @default false
   */
  danger?: boolean;
  /**
   * @default false
   */
  disabled?: boolean;
  onSelect: () => void;
}
export declare function MenuItem(props: MenuItemProps): React.JSX.Element;

// number-field

/**
 * A number that is typed, moved by one `step` at its sides, or picked from the usual ones in `presets`. What is typed
 * counts on Enter or when the field is left, brought inside the range; what is no number is taken back. The arrow keys up
 * and down move it by a step, or ten with Shift.
 */
export interface NumberFieldProps {
  /**
   * What the number is, for assistive technology and its tooltip.
   */
  label: string;
  value: number;
  min: number;
  max: number;
  /**
   * @default 1
   */
  step?: number;
  unit?: string;
  /**
   * @default []
   */
  presets?: readonly number[];
  /**
   * Only the number, without the buttons at its sides, where several stand together.
   * @default false
   */
  plain?: boolean;
  /**
   * @default "Less"
   */
  lessLabel?: string;
  /**
   * @default "More"
   */
  moreLabel?: string;
  /**
   * @default "Usual ones"
   */
  presetsLabel?: string;
  onValueChange: (value: number) => void;
}
export declare function NumberField(props: NumberFieldProps): React.JSX.Element;

// option-list

/**
 * Settings that belong together, one `OptionRow` each, in one frame.
 */
export interface OptionListProps {
  label: string;
  children: React.ReactNode;
}
export declare function OptionList(props: OptionListProps): React.JSX.Element;

/**
 * One setting: its icon and name, a `detail` under it, what it is set to in `value`, and its `control` at the end.
 * Pressing anywhere on the row works the control. `warning` says the detail needs a look. A `disabled` one cannot be
 * chosen now, and its detail says why; the control is disabled with it. `path` is where something is kept, in place of the
 * detail: on one line, cut in the middle where it does not fit.
 */
export interface OptionRowProps {
  icon?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  label: string;
  detail?: string;
  path?: string;
  value?: string;
  /**
   * @default false
   */
  warning?: boolean;
  /**
   * @default false
   */
  disabled?: boolean;
  /**
   * A `Switch`, a `Select` or a `Button`.
   */
  control: ReactNode;
}
export declare function OptionRow(props: OptionRowProps): React.JSX.Element;

// order-list

export declare const OrderItem: any;

/**
 * Things in an order of the person's own: drag one by its row, or move the chosen one with Alt and an arrow key. The cross
 * takes one out, and shows on the row pointed at.
 */
export interface OrderListProps {
  label: string;
  items: readonly OrderItem[];
  /**
   * Each shows its place, for when a number key stands for it.
   * @default false
   */
  numbered?: boolean;
  /**
   * The one chosen.
   */
  value: string | undefined;
  onValueChange: (value: string) => void;
  /**
   * The values in their new order.
   */
  onOrderChange: (values: readonly string[]) => void;
  removeLabel: (label: string) => string;
  /**
   * Takes one out; without it the list keeps all it has.
   */
  onRemove?: (value: string) => void;
}
export declare function OrderList(props: OrderListProps): React.JSX.Element;

// place-picker

/**
 * One of the nine places of a picture.
 */
export declare const Place: any;

/**
 * Where something stands in the picture, picked on a small screen of nine places.
 */
export interface PlacePickerProps {
  /**
   * What is being placed, for assistive technology.
   */
  label: string;
  /**
   * The places by name, for assistive technology and the tooltips.
   */
  names: Readonly<Record<"left" | "right" | "top" | "bottom" | "top-left" | "top-right" | "middle" | "bottom-left" | "bottom-right", string>>;
  value: "left" | "right" | "top" | "bottom" | "top-left" | "top-right" | "middle" | "bottom-left" | "bottom-right";
  onValueChange: (value: Place) => void;
}
export declare function PlacePicker(props: PlacePickerProps): React.JSX.Element;

// question

/**
 * A question that has to be answered before anything goes on, as a small window of its own or over the one it is about:
 * what would happen, in `detail`, and the answers, the safe one first and the act last.
 */
export interface QuestionProps {
  icon: ReactNode;
  /**
   * @default "neutral"
   */
  tone?: "neutral" | "warning" | "danger";
  title: string;
  detail: string;
  /**
   * Something to set with the answer, such as a `Checkbox` that stops the question from being asked again.
   */
  children?: React.ReactNode;
  actions: ReactNode;
}
export declare function Question(props: QuestionProps): React.JSX.Element;

// screen-note

/**
 * A short line that floats over the screen: a size, what to do next, what was just done. It takes no pointer.
 */
export interface ScreenNoteProps {
  icon?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * The colour of the icon.
   * @default "neutral"
   */
  tone?: "neutral" | "warning" | "danger" | "success";
  /**
   * What it means for what goes on, under the line, as for a microphone that was lost.
   */
  detail?: string;
  children: React.ReactNode;
}
export declare function ScreenNote(props: ScreenNoteProps): React.JSX.Element;

// selection-frame

/**
 * The part of the screen in use, over everything else, placed in the pixels of its container. With `handles` it can
 * still be resized; `tone="live"` is the frame around a recording; `shade` dims what lies outside.
 */
export interface SelectionFrameProps {
  x: number;
  y: number;
  width: number;
  height: number;
  /**
   * @default "accent"
   */
  tone?: "accent" | "live";
  /**
   * @default false
   */
  withHandles?: boolean;
  /**
   * @default false
   */
  shade?: boolean;
}
export declare function SelectionFrame(props: SelectionFrameProps): React.JSX.Element;

// sheet

/**
 * Lines to hold things to, over the sheet they stand on; never a part of the picture itself.
 */
export interface SheetGridProps {
  step: number;
}
export declare function SheetGrid(props: SheetGridProps): React.JSX.Element;

/**
 * What shows through a sheet without a ground: small squares, as every picture editor draws nothing.
 */
export interface SheetClearProps {}
export declare function SheetClear(props: SheetClearProps): React.JSX.Element;

/**
 * Numbers along one edge of a view, which count the pixels of the sheet in it. The app tells where the sheet begins and
 * how much it is enlarged; `from` and `to` mark how far what is chosen reaches.
 */
export interface RulerProps {
  axis: "x" | "y";
  /**
   * How long the ruler is on the screen, in pixels.
   */
  length: number;
  /**
   * Where the sheet begins on it.
   */
  start: number;
  /**
   * Pixels on the screen for one of the sheet.
   */
  scale: number;
  from?: number;
  to?: number;
}
export declare function Ruler(props: RulerProps): React.JSX.Element;

// shortcut-list

/**
 * Shortcuts that belong together under one title, one `ShortcutRow` each; `action` stands beside the title.
 */
export interface ShortcutListProps {
  title: string;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
}
export declare function ShortcutList(props: ShortcutListProps): React.JSX.Element;

/**
 * What can be done, and how: `keys` holds the ways to press it, each a list of keys held together, and `gesture` a way
 * with the mouse, in words. A row with neither names something to know about, with a `detail` that tells what it does.
 * `unset` says that it has no keys now, `warning` that its keys do not work.
 */
export interface ShortcutRowProps {
  label: string;
  detail?: string;
  /**
   * @default []
   */
  keys?: readonly (readonly string[])[];
  gesture?: string;
  unset?: string;
  warning?: string;
}
export declare function ShortcutRow(props: ShortcutRowProps): React.JSX.Element;

// size-picker

/**
 * One thickness of a line, or one size of words.
 */
export declare const SizeOption: any;

/**
 * One size of a few, each shown as it is: a line as thick as it draws, or a letter that grows. It stands in a `Toolbar`.
 */
export interface SizePickerProps {
  /**
   * What the size is of, for assistive technology.
   */
  label: string;
  options: readonly SizeOption[];
  value: string;
  onValueChange: (value: string) => void;
}
export declare function SizePicker(props: SizePickerProps): React.JSX.Element;

// slider-row

/**
 * A value picked along a track, with its name before it and what it is now after it. With `automatic` the device can set
 * it by itself; moving the slider takes it over.
 */
export interface SliderRowProps {
  label: string;
  value: number;
  /**
   * @default 0
   */
  min?: number;
  /**
   * @default 100
   */
  max?: number;
  /**
   * @default 1
   */
  step?: number;
  /**
   * The value in words, as in "38 %".
   */
  shown: string;
  automatic?: { readonly label: string; readonly on: boolean; readonly onChange: (on: boolean) => void; };
  /**
   * It has no effect now, such as while what it belongs to is off.
   * @default false
   */
  disabled?: boolean;
  onValueChange: (value: number) => void;
}
export declare function SliderRow(props: SliderRowProps): React.JSX.Element;

// step-row

/**
 * One step of a list that was recorded: its number, its words, which are edited in place, and a button that takes it
 * out. The number picks the step, and so does going into its words.
 */
export interface StepRowProps {
  index: number;
  value: string;
  selected: boolean;
  /**
   * The names of the words, the number and the button, for assistive technology.
   */
  fieldLabel: string;
  selectLabel: string;
  removeLabel: string;
  onSelect: () => void;
  onValueChange: (value: string) => void;
  onRemove: () => void;
}
export declare function StepRow(props: StepRowProps): React.JSX.Element;

// timeline

/**
 * A recording laid out over its `length`, one `TimelineRow` per part of it, with the line of the moment that is shown
 * at `position`. Both are in the same unit, as are the blocks. `over` holds what goes through all rows: `TimelineMark`s
 * and a `TimelineGuide`. To show a stretch of a long recording, take its start away from every place and give its length.
 */
export interface TimelineProps {
  label: string;
  length: number;
  position: number;
  over?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
}
export declare function Timeline(props: TimelineProps): React.JSX.Element;

/**
 * The times over the rows, first in a `Timeline`: pressing or dragging along it shows that moment, and so do the arrow
 * keys, one `step` at a time, or ten with Shift. It tells where the pointer is and whether Alt is held (`free`); the app
 * answers with the `position`, which may hold at something near. `aside` stands before the times.
 */
export interface TimelineRulerProps {
  /**
   * What is moved, for assistive technology.
   */
  label: string;
  length: number;
  position: number;
  /**
   * @default 1
   */
  step?: number;
  ticks: readonly { readonly at: number; readonly label: string; }[];
  aside?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  onSeek: (position: number, free: boolean) => void;
}
export declare function TimelineRuler(props: TimelineRulerProps): React.JSX.Element;

/**
 * One moment to come back to, in `over`: a small flag on the times and a thin line through all rows. Its name is the
 * tooltip, and stands beside the flag while it is `selected`. Marks too near to be told apart are one, with their `count`.
 */
export interface TimelineMarkProps {
  at: number;
  length: number;
  label: string;
  /**
   * @default 1
   */
  count?: number;
  /**
   * @default false
   */
  selected?: boolean;
  onSelect: () => void;
}
export declare function TimelineMark(props: TimelineMarkProps): React.JSX.Element;

/**
 * Where something stands while it is dragged, in `over`: a line through all rows with the time in `label`. It is thin
 * and quiet while the thing moves freely, and in the accent once it is `caught` by something near. The time stands below
 * the flags, so that a mark stays in sight.
 */
export interface TimelineGuideProps {
  at: number;
  length: number;
  label: string;
  /**
   * @default false
   */
  caught?: boolean;
}
export declare function TimelineGuide(props: TimelineGuideProps): React.JSX.Element;

/**
 * One part of the recording: its icon and name, then what happens in it. `tall` is for the recording itself.
 */
export interface TimelineRowProps {
  icon: ReactNode;
  label: string;
  /**
   * @default false
   */
  tall?: boolean;
  children?: React.ReactNode;
}
export declare function TimelineRow(props: TimelineRowProps): React.JSX.Element;

/**
 * What of a block is moved, and whether it should not hold at anything near (`free`, while Alt is held).
 */
export declare const TimelineMove: any;

/**
 * A stretch of a row, from `start` to `end` of the `length`: a clip with its frames in `media`, or a block with its
 * words. With `onRangeChange` it is dragged to another time, and by its ends made longer or shorter; the arrow keys move
 * the block or the end that has the focus by one `step`, or ten with Shift. It tells where the pointer has it, and the
 * app answers with the place it takes. Only what is inside the timeline is drawn, and an end outside it has no handle.
 * A `fixed` one, such as a clip, moves only at its ends. The handles are small knobs on the very edges, so that hardly
 * anything of the block is covered.
 */
export interface TimelineBlockProps {
  start: number;
  end: number;
  length: number;
  /**
   * @default 1
   */
  step?: number;
  label: string;
  /**
   * What kind of block it is, before its words.
   */
  icon?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * A little more, after its words.
   */
  detail?: string;
  /**
   * @default "accent"
   */
  tone?: "warning" | "danger" | "success" | "accent" | "info";
  media?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  selected?: boolean;
  /**
   * @default false
   */
  fixed?: boolean;
  /**
   * The names of the two ends, for assistive technology.
   * @default "Start"
   */
  startLabel?: string;
  /**
   * @default "End"
   */
  endLabel?: string;
  onSelect: () => void;
  onRangeChange?: (range: [number, number], move: TimelineMove) => void;
  /**
   * It was let go, by the pointer or the keys.
   */
  onRangeEnd?: () => void;
}
export declare function TimelineBlock(props: TimelineBlockProps): React.JSX.Element;

/**
 * The loudness of a sound over a row, each of `levels` from 0 to 1; it dims where the sound is `muted`.
 */
export interface TimelineWaveProps {
  levels: readonly number[];
  /**
   * @default false
   */
  muted?: boolean;
}
export declare function TimelineWave(props: TimelineWaveProps): React.JSX.Element;

// title-bar

/**
 * The top of a window that draws its own frame: the app's mark, the window's name with a `status` after it, the
 * window's own `actions`, then minimise, maximise and close, up against the corner. An empty stretch of it moves the window.
 */
export interface TitleBarProps {
  icon?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  title: string;
  /**
   * What the window is doing, a `Badge` or a short text.
   */
  status?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * The name of the button that minimises, for assistive technology.
   */
  minimizeLabel?: string;
  /**
   * Minimises the window; without it there is no such button, as in a dialog.
   */
  onMinimize?: () => void;
  maximizeLabel?: string;
  /**
   * Fills the screen with the window, or takes it back; without it there is no such button.
   */
  onMaximize?: () => void;
  closeLabel: string;
  onClose: () => void;
}
export declare function TitleBar(props: TitleBarProps): React.JSX.Element;

// toolbar

/**
 * Tools that float over what they work on, in one row, or with `orientation="vertical"` in one column: `ToolButton`s, a `SwatchPicker`, the main act as a `Button` at
 * the end, with a `ToolbarSeparator` between groups. Tab enters and leaves it, the arrow keys move inside.
 */
export interface ToolbarProps extends React.ComponentPropsWithRef<"div"> {
  dir?: Direction;
  asChild?: boolean;
  orientation?: Orientation;
  loop?: boolean;
  /**
   * The toolbar's name for assistive technology.
   */
  label: string;
}
export declare function Toolbar(props: ToolbarProps): React.JSX.Element;

/**
 * What goes on while the toolbar is up: a lamp that is red while `live`, the time so far and a `detail`.
 */
export interface ToolbarStatusProps {
  live: boolean;
  /**
   * The time so far, or a short state.
   */
  value: string;
  detail?: string;
}
export declare function ToolbarStatus(props: ToolbarStatusProps): React.JSX.Element;

/**
 * Where a `Toolbar` is taken hold of to move it off what it covers; it stands first. The app moves the toolbar with the
 * pointer, from `onPointerDown` on. A mouse only: whatever the toolbar covers can be reached without it too.
 */
export interface ToolbarGripProps extends React.ComponentPropsWithRef<"span"> {
  label: string;
}
export declare function ToolbarGrip(props: ToolbarGripProps): React.JSX.Element;

/**
 * A few words between the tools, as high as they are: what is in hand, or what to press next. Where the bar has no room for
 * all of them they are cut, before any tool gives way, and told whole when pointed at.
 */
export interface ToolbarNoteProps {
  children: React.ReactNode;
}
export declare function ToolbarNote(props: ToolbarNoteProps): React.JSX.Element;

/**
 * The line between two groups of tools.
 */
export interface ToolbarSeparatorProps {}
export declare function ToolbarSeparator(props: ToolbarSeparatorProps): React.JSX.Element;

/**
 * One tool of a `Toolbar`. Its `label` stands under the icon with `showLabel`, for tools people meet rarely; without it
 * the label is the tooltip, with the `keys` that do the same. `pressed` marks the tool in use, or one that is on, by a quiet ground and an icon in the accent; the solid fill
 * is the main act's alone. Leave it out for a tool that acts once.
 */
export interface ToolButtonProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
  icon: ReactNode;
  label: string;
  /**
   * @default false
   */
  showLabel?: boolean;
  pressed?: boolean;
  /**
   * What it turns on and off is off: its icon is struck through. It goes with `pressed={false}`.
   * @default false
   */
  off?: boolean;
  /**
   * The keys that do the same, held together.
   * @default []
   */
  keys?: readonly string[];
  /**
   * Where the tooltip stands, and whether it is kept in sight, as in a picture of it.
   */
  hint?: { readonly side?: "top" | "right" | "bottom" | "left"; readonly open?: boolean; };
}
export declare function ToolButton(props: ToolButtonProps): React.JSX.Element;

// trim-strip

/**
 * A recording laid out as a strip of its frames (`media`), with a handle at each end that cuts it. The handles stand
 * outside the part that is kept, so that their inner edges are where it is cut and no frame of it is covered; what falls
 * outside is dimmed. The arrow keys move a handle by one `step`, or ten with Shift. It tells where the pointer has a
 * handle and whether Alt is held (`free`); the app answers with the `value`, which may hold at something near, and with
 * the `guide`: the time where the handle is, and whether it is `caught`.
 */
export interface TrimStripProps {
  media: ReactNode;
  /**
   * The length of the recording, in the unit of `value`.
   */
  max: number;
  /**
   * @default 1
   */
  step?: number;
  /**
   * Moments that were marked while it was recorded, each with its name as a tooltip.
   * @default []
   */
  marks?: readonly { readonly at: number; readonly label: string; }[];
  /**
   * Where the kept part starts and ends.
   */
  value: readonly [number, number];
  guide?: { readonly at: number; readonly label: string; readonly caught?: boolean; };
  /**
   * The names of the two handles, for assistive technology.
   */
  startLabel: string;
  endLabel: string;
  onValueChange: (value: [number, number], free: boolean) => void;
  /**
   * The handle was let go.
   */
  onValueEnd?: () => void;
}
export declare function TrimStrip(props: TrimStripProps): React.JSX.Element;

// window

/**
 * A window that draws its own frame: a `TitleBar` at the top, `WindowBar`s for what acts on the whole window, and
 * the content between them. The app gives it its size.
 */
export interface WindowFrameProps {
  /**
   * The window's name for assistive technology.
   */
  label: string;
  className?: string;
  children: React.ReactNode;
}
export declare function WindowFrame(props: WindowFrameProps): React.JSX.Element;

/**
 * A row of controls along an edge of a window: under the title for what changes the view, at the bottom for what is
 * done with it. What stands in `end` goes to the far side, the main act last.
 */
export interface WindowBarProps {
  /**
   * @default "top"
   */
  edge?: "top" | "bottom";
  end?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children?: React.ReactNode;
}
export declare function WindowBar(props: WindowBarProps): React.JSX.Element;

export declare const WindowPlace: any;

/**
 * The places of a window, one under the other along its side, in groups if some have a `heading`. `start` stands above
 * them, such as the sign of the app, and `end` holds the places that belong at the bottom, such as the settings.
 */
export interface WindowNavProps {
  /**
   * What the places are, for assistive technology.
   */
  label: string;
  items: readonly WindowPlace<Value>[];
  start?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default []
   */
  end?: readonly WindowPlace<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
}
export declare function WindowNav(props: WindowNavProps): React.JSX.Element;

/**
 * The middle of a window: a `WindowStage` with `WindowPanel`s beside it.
 */
export interface WindowBodyProps {
  children: React.ReactNode;
}
export declare function WindowBody(props: WindowBodyProps): React.JSX.Element;

/**
 * What can be set about the thing in the middle of a window, along one of its sides.
 */
export interface WindowPanelProps {
  side: "bottom" | "start" | "end";
  label: string;
  children: React.ReactNode;
}
export declare function WindowPanel(props: WindowPanelProps): React.JSX.Element;

/**
 * Where a picture or a video is worked on, on a sunken ground; `tools`, a `Toolbar`, floats over its lower edge.
 */
export interface WindowStageProps {
  tools?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
}
export declare function WindowStage(props: WindowStageProps): React.JSX.Element;

/**
 * The picture on a `WindowStage`, as large as it gets in the shape of a screen.
 */
export interface StagePictureProps {
  children: React.ReactNode;
}
export declare function StagePicture(props: StagePictureProps): React.JSX.Element;

// action-bar

/**
 * The actions of a screen, held at the bottom in reach of the thumb: the main one on the right, up to two others or a
 * short note on the left. `stacked` gives the main action the full width with the others under it.
 */
export interface ActionBarProps {
  /**
   * The main action.
   */
  children: React.ReactNode;
  others?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  note?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  stacked?: boolean;
}
export declare function ActionBar(props: ActionBarProps): React.JSX.Element;

// avatar

/**
 * A round mark for a person, a work or a machine at the head of a row: a picture, an icon or up to two letters.
 */
export interface AvatarProps {
  name: string;
  children: React.ReactNode;
}
export declare function Avatar(props: AvatarProps): React.JSX.Element;

// bottom-nav

/**
 * One place of the bottom navigation.
 */
export declare const BottomNavItem: any;

/**
 * The app's three to five main places, in reach of the thumb; the one shown has a pill behind its icon.
 */
export interface BottomNavProps {
  /**
   * The navigation's name for assistive technology.
   */
  label: string;
  items: readonly BottomNavItem[];
  value: string;
  onValueChange: (value: string) => void;
}
export declare function BottomNav(props: BottomNavProps): React.JSX.Element;

// bottom-sheet

/**
 * A height a sheet rests at: about half of the screen, or all of it below the status bar.
 */
export declare const SheetDetent: any;

/**
 * A panel that rises from the bottom over the screen, for a choice or a short task that keeps the screen in sight. A
 * drag down, a tap beside it, Escape or its own action closes it. It is as tall as its content; with two `detents` it
 * rests at either, and a drag or a tap on the handle moves between them. With `modal={false}` the screen behind stays
 * undimmed and in use, for a note about what it shows. It lives in the `overlay` of its `Screen`, one at a time;
 * `Sheet` is the web's side panel. `head` puts the tabs of the sheet, or the thing it is about, in place of the title, and
 * `closeButton` a button that closes it in place of the handle.
 */
export interface BottomSheetProps {
  open: boolean;
  /**
   * @default true
   */
  modal?: boolean;
  /**
   * The bar at the top that says the sheet can be dragged; without it the sheet stays put until answered.
   * @default true
   */
  handle?: boolean;
  /**
   * The name of a button at the end of the top that closes the sheet, which then has no handle and can still be dragged.
   */
  closeButton?: string;
  /**
   * The heights it rests at, the first one when it opens.
   */
  detents?: readonly SheetDetent[];
  /**
   * The name of the handle of a sheet with two detents, for assistive technology.
   */
  resizeLabel?: string;
  title: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * What stands at the top; the title and the description are then read by assistive technology alone.
   */
  head?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * The name of the area beside the sheet, which closes it, for assistive technology.
   */
  closeLabel: string;
  onClose: () => void;
  children?: React.ReactNode;
  /**
   * The sheet's buttons, stacked, the main one first.
   */
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * Sets the title and the description in the middle.
   * @default false
   */
  centred?: boolean;
  /**
   * Runs the children from edge to edge, for a plain `ListSection`.
   * @default false
   */
  flush?: boolean;
  /**
   * Its height in pixels above the system's own bar, whatever it holds; at most what the screen has room for.
   */
  height?: number;
}
export declare function BottomSheet(props: BottomSheetProps): React.JSX.Element;

// carousel

/**
 * Pictures in one place that give way to each other by themselves, with a mark for each under them. They follow a finger, and
 * rest while a pointer or the focus is on them and when the system is set to less motion.
 */
export interface CarouselProps {
  /**
   * What the pictures are, for assistive technology.
   */
  label: string;
  /**
   * The width of a picture in heights.
   */
  aspectRatio: number;
  /**
   * How long each one stays, in milliseconds; 0 leaves the turning to the finger.
   * @default 5000
   */
  every?: number;
  /**
   * Which one it is, in words, for assistive technology.
   * @default (shown, count) => `${String(shown)} / ${String(count)}`
   */
  place?: (shown: number, count: number) => string;
  children: React.ReactNode;
}
export declare function Carousel(props: CarouselProps): React.JSX.Element;

// check-row

/**
 * One of a list where several can be picked: the whole row turns the box at its end.
 */
export interface CheckRowProps {
  title: React.ReactNode;
  /**
   * A short line over the title: where it is from, whose it is.
   */
  overline?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * An icon, an `Avatar` or a number before the text.
   */
  leading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  defaultChecked?: CheckedState;
  checked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
}
export declare function CheckRow(props: CheckRowProps): React.JSX.Element;

// choice-list

/**
 * One choice of a few or of many, each a `ChoiceRow`, with a check on the picked one. It stands in a `BottomSheet` or
 * on a screen of its own; the web shows a `Choicebox` or a `Select`.
 */
export interface ChoiceListProps {
  /**
   * What is being chosen, for assistive technology.
   */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Runs the rows from edge to edge and not on a surface of their own.
   * @default false
   */
  plain?: boolean;
  children: React.ReactNode;
}
export declare function ChoiceList(props: ChoiceListProps): React.JSX.Element;

/**
 * One choice of a `ChoiceList`; a tap picks it.
 */
export interface ChoiceRowProps {
  title: ReactNode;
  /**
   * A short line over the title: where it is from, whose it is.
   */
  overline?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * An icon, an `Avatar` or a number before the text.
   */
  leading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  value: string;
  /**
   * @default false
   */
  disabled?: boolean;
}
export declare function ChoiceRow(props: ChoiceRowProps): React.JSX.Element;

// confirm-sheet

/**
 * Asks before something that spends or cannot be undone: what will happen, then the two answers. The button names the
 * act, never "OK"; `destructive` marks one that removes. A step that can be undone does not ask: it
 * happens, and a `MobileToast` offers the way back.
 */
export interface ConfirmSheetProps {
  open: boolean;
  title: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  confirmLabel: string;
  cancelLabel: string;
  /**
   * @default false
   */
  destructive?: boolean;
  /**
   * Sets the question and what will happen in the middle.
   * @default false
   */
  centred?: boolean;
  confirmIcon?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * How the act is drawn, unless it is `destructive`.
   * @default "default"
   */
  confirmVariant?: "default" | "warning" | "link" | "accent" | "secondary" | "outline" | "ghost" | "destructive" | "danger-solid";
  /**
   * @default "ghost"
   */
  cancelVariant?: "default" | "warning" | "link" | "accent" | "secondary" | "outline" | "ghost" | "destructive" | "danger-solid";
  onConfirm: () => void;
  onCancel: () => void;
  /**
   * What else to know: the cost, the time, what stays.
   */
  children?: React.ReactNode;
}
export declare function ConfirmSheet(props: ConfirmSheetProps): React.JSX.Element;

// device-frame

/**
 * A drawn phone around a `Screen`, for boards and stories only: it is no part of an app and no part of the
 * specification. It shows the time and the home mark where the system draws them.
 */
export interface DeviceFrameProps {
  children: React.ReactNode;
}
export declare function DeviceFrame(props: DeviceFrameProps): React.JSX.Element;

// filter-chip

/**
 * Narrows a list: on or off, several at once, with a check while on. It is drawn lower than a button and still answers
 * a touch over the whole target height. For one choice of a few use `Segmented`.
 */
export interface FilterChipProps extends React.ComponentPropsWithRef<"button"> {
  children: React.ReactNode;
  selected: boolean;
  /**
   * How many rows it leaves.
   */
  count?: number;
  onSelectedChange: (selected: boolean) => void;
}
export declare function FilterChip(props: FilterChipProps): React.JSX.Element;

/**
 * A line of chips that scrolls sideways when they do not fit; `label` names it for assistive technology.
 */
export interface FilterChipsProps {
  label: string;
  children: React.ReactNode;
}
export declare function FilterChips(props: FilterChipsProps): React.JSX.Element;

// floating-bar

/**
 * A bar that floats over the end of a screen's body, for the one act the screen is for: what it is about and its buttons. It
 * is the `floating` part of a `Screen`, and grows in its place when it appears; with `turns` it turns level meanwhile.
 */
export interface FloatingBarProps {
  /**
   * @default false
   */
  turns?: boolean;
  children: React.ReactNode;
}
export declare function FloatingBar(props: FloatingBarProps): React.JSX.Element;

// list-row

/**
 * What every row of a list can say.
 */
export declare const RowText: any;

/**
 * The classes of a row's frame, as tall as its lines.
 */
export declare const rowFrame: ({ overline, detail }: Pick<RowText, "overline" | "detail">) => string;

/**
 * The leading mark and the lines of text of a row.
 */
export interface RowBodyProps {
  title: ReactNode;
  /**
   * A short line over the title: where it is from, whose it is.
   */
  overline?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * An icon, an `Avatar` or a number before the text.
   */
  leading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function RowBody(props: RowBodyProps): React.JSX.Element;

/**
 * One row of a list, as tall as its lines: the title alone, with a detail under it, or with a line over it too. Text
 * wraps and the row grows. With `onSelect` the whole row is the button; a chevron says it opens another screen, and
 * `opens={false}` drops it for a row that acts at once. `current` marks the place being shown; one choice of
 * several is a `ChoiceRow`.
 */
export interface ListRowProps {
  title: ReactNode;
  /**
   * A short line over the title: where it is from, whose it is.
   */
  overline?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * An icon, an `Avatar` or a number before the text.
   */
  leading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * A value or a state after the text, before the chevron; a control when the row itself is no button.
   */
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  current?: boolean;
  /**
   * @default true
   */
  opens?: boolean;
  onSelect?: () => void;
}
export declare function ListRow(props: ListRowProps): React.JSX.Element;

// list-section

/**
 * A titled group of rows with hairlines between them; `action` sits beside the title, `note` under the rows. The rows
 * stand on one rounded surface; `plain` runs them from edge to edge, for a long list that is the whole screen.
 */
export interface ListSectionProps {
  title?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * The group's name for assistive technology when no title is shown, as in a sheet that is titled itself.
   */
  label?: string;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  note?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  plain?: boolean;
  /**
   * The values at the end of the rows stand in one column, whether a row opens another screen or not.
   * @default false
   */
  aligned?: boolean;
  children: React.ReactNode;
}
export declare function ListSection(props: ListSectionProps): React.JSX.Element;

// mobile-toast

/**
 * A short word that something is done, over the bottom of the screen, one at a time; `action` undoes it or opens it.
 * It leaves by itself: with `onDone` it says when, later when there is an action to reach.
 */
export interface MobileToastProps {
  /**
   * @default "success"
   */
  status?: RunStatus;
  children: React.ReactNode;
  /**
   * At most one, never a "Dismiss".
   */
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  onDone?: () => void;
}
export declare function MobileToast(props: MobileToastProps): React.JSX.Element;

// row-actions

/**
 * One action behind a row.
 */
export declare const RowAction: any;

/**
 * A row with up to three actions behind its end, shown by swiping it aside. A swipe is a shortcut that nothing on the
 * screen announces, so each action also stands on the screen the row opens.
 */
export interface RowActionsProps {
  actions: readonly RowAction[];
  children: React.ReactNode;
}
export declare function RowActions(props: RowActionsProps): React.JSX.Element;

// screen-header

/**
 * The bar at the top of a screen: the way back, the title in the middle with a line under it, one or two actions. A
 * screen opened over another closes (`leave="close"`); one further in goes back. `large` sets the title big at the left,
 * for the first screen of a tab; it shrinks into the bar once the body scrolls. `start` keeps it in the bar, at the left.
 */
export interface ScreenHeaderProps {
  title: ReactNode;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default "back"
   */
  leave?: "back" | "close";
  /**
   * The name of the back or close button for assistive technology.
   */
  leaveLabel?: string;
  /**
   * Goes back or closes; without it the bar has no such button, as on a tab's first screen.
   */
  onLeave?: () => void;
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  large?: boolean;
  /**
   * Sets the title at the left of the bar and not in its middle.
   * @default false
   */
  start?: boolean;
  /**
   * Stands in the bar in place of the title, as wide as the room between the buttons: a bare `SearchInput`.
   */
  field?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function ScreenHeader(props: ScreenHeaderProps): React.JSX.Element;

// screen

/**
 * One phone screen: a top bar, a body that scrolls and what stays at the bottom (an `ActionBar` or the `BottomNav`).
 * It sets the mobile layer, so every component inside takes its phone size, and it holds an open `BottomSheet` in
 * `overlay`, and a `FloatingBar` over the end of the body in `floating`. The bars keep clear of the system's own areas at the top and the bottom, and the top bar
 * draws its edge once the body scrolls under it.
 */
export interface ScreenProps {
  /**
   * The screen's name for assistive technology.
   */
  label: string;
  top?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  bottom?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  overlay?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  floating?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children?: React.ReactNode;
  /**
   * Classes of the scrolling body.
   */
  className?: string;
}
export declare function Screen(props: ScreenProps): React.JSX.Element;

// select-row

/**
 * A setting with its current value; a tap opens the choices in a `BottomSheet`. The web opens a `Select` instead.
 */
export interface SelectRowProps {
  label: ReactNode;
  value: ReactNode;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  onOpen: () => void;
}
export declare function SelectRow(props: SelectRowProps): React.JSX.Element;

// stepper

/**
 * A number moved by small steps, with a full touch target on each side; the end of the range turns its button off.
 */
export interface StepperProps {
  /**
   * What the number is, for assistive technology.
   */
  label: string;
  value: number;
  /**
   * The value as it reads, when a bare number does not say enough ("$1.50").
   */
  shown?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  min: number;
  max: number;
  /**
   * @default 1
   */
  step?: number;
  lessLabel: string;
  moreLabel: string;
  onValueChange: (value: number) => void;
}
export declare function Stepper(props: StepperProps): React.JSX.Element;

// styles

/**
 * A group of rows set in from the screen's edges on one rounded surface, set apart from a sheet too.
 */
export declare const rowGroup: "flex flex-col overflow-hidden rounded-overlay [--first-rule:0px] bg-surface-raised in-data-[slot=bottom-sheet]:bg-surface-sunken";

/**
 * The holder of one row: a hairline over every row but the first, starting where the row's text starts; a theme may set its width and its start, and one over the first row of a list from edge to edge.
 */
export declare const rowHolder: "relative [--rule-start:var(--am-look-list-row-padding,var(--am-mobile-margin-compact))] [--rule:var(--am-look-list-row-rule-width,var(--am-component-hairline-width))] first:[--rule:var(--first-rule,var(--am-look-list-row-rule-first,0px))] before:pointer-events-none before:absolute before:top-0 before:right-0 before:left-(--am-look-list-row-rule-start,var(--rule-start)) before:z-1 before:h-(--rule) before:bg-line-subtle has-data-[slot=row-leading]:[--rule-start:calc(var(--am-look-list-row-padding,var(--am-mobile-margin-compact))+var(--am-mobile-row-icon)+var(--am-look-list-row-gap,var(--am-density-stack-gap)))] has-[[data-slot=row-leading]_[data-slot=avatar]]:[--rule-start:calc(var(--am-look-list-row-padding,var(--am-mobile-margin-compact))+var(--am-mobile-avatar)+var(--am-look-list-row-gap,var(--am-density-stack-gap)))]";

/**
 * What a row that answers a tap adds: the pressed colour and the focus ring inside its edges.
 */
export declare const rowPress: "cursor-pointer outline-none transition-colors ease-fade active:bg-surface-active focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-line-focus has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:-outline-offset-2 has-focus-visible:outline-line-focus disabled:pointer-events-none disabled:opacity-disabled has-disabled:pointer-events-none";

// switch-row

/**
 * A setting that is on or off, effective at once: the whole row turns the switch at its end.
 */
export interface SwitchRowProps {
  title: React.ReactNode;
  /**
   * A short line over the title: where it is from, whose it is.
   */
  overline?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * An icon, an `Avatar` or a number before the text.
   */
  leading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}
export declare function SwitchRow(props: SwitchRowProps): React.JSX.Element;

// badge

/**
 * A short label: a count, a kind or a run state.
 */
export interface BadgeProps extends React.ComponentPropsWithRef<"span"> {
  /**
   * @default "default"
   */
  variant?: "default" | "warning" | "danger" | "success" | "accent" | "info" | "secondary" | "outline" | "destructive" | "waiting" | "running";
  /**
   * @default "default"
   */
  size?: "default" | "sm";
  /**
   * @default false
   */
  asChild?: boolean;
}
export declare function Badge(props: BadgeProps): React.JSX.Element;

// banner

/**
 * A state of the whole screen under its top bar while it lasts: the connection is lost, an update waits, a chat is archived.
 */
export interface BannerProps {
  /**
   * @default "info"
   */
  tone?: "warning" | "danger" | "info";
  icon?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function Banner(props: BannerProps): React.JSX.Element;

// button

/**
 * The classes of a button by variant and size, for elements that look like one.
 */
export declare const buttonVariants: (props?: (ConfigVariants<{ variant: { default: string; secondary: string; outline: string; ghost: string; destructive: string; warning: string; "danger-solid": string; accent: string; link: string; }; size: { sm: string; default: string; lg: string; xl: string; icon: string; "icon-sm": string; "icon-xs": string; }; }> & ClassProp) | undefined) => string;

/**
 * A button; `asChild` renders its single child (a link, say) with the button's look.
 */
export interface ButtonProps extends React.ComponentPropsWithRef<"button"> {
  /**
   * @default "default"
   */
  variant?: "default" | "warning" | "link" | "accent" | "secondary" | "outline" | "ghost" | "destructive" | "danger-solid";
  /**
   * @default "default"
   */
  size?: "icon" | "default" | "sm" | "lg" | "xl" | "icon-sm" | "icon-xs";
  /**
   * @default false
   */
  asChild?: boolean;
}
export declare function Button(props: ButtonProps): React.JSX.Element;

// card

/**
 * A raised surface grouping related content.
 */
export interface CardProps extends React.ComponentPropsWithRef<"div"> {}
export declare function Card(props: CardProps): React.JSX.Element;

/**
 * The card's title row, with room for an action at the end.
 */
export interface CardHeaderProps extends React.ComponentPropsWithRef<"div"> {}
export declare function CardHeader(props: CardHeaderProps): React.JSX.Element;

/**
 * The card's title.
 */
export interface CardTitleProps extends React.ComponentPropsWithRef<"div"> {}
export declare function CardTitle(props: CardTitleProps): React.JSX.Element;

/**
 * A line under the card's title.
 */
export interface CardDescriptionProps extends React.ComponentPropsWithRef<"div"> {}
export declare function CardDescription(props: CardDescriptionProps): React.JSX.Element;

/**
 * An action at the end of the card's header.
 */
export interface CardActionProps extends React.ComponentPropsWithRef<"div"> {}
export declare function CardAction(props: CardActionProps): React.JSX.Element;

/**
 * The card's body.
 */
export interface CardContentProps extends React.ComponentPropsWithRef<"div"> {}
export declare function CardContent(props: CardContentProps): React.JSX.Element;

/**
 * The card's closing row.
 */
export interface CardFooterProps extends React.ComponentPropsWithRef<"div"> {}
export declare function CardFooter(props: CardFooterProps): React.JSX.Element;

// checkbox

/**
 * A box that is checked, unchecked or, with `checked="indeterminate"`, part of a set that is partly checked.
 */
export interface CheckboxProps extends React.ComponentPropsWithRef<"button"> {
  checked?: CheckboxPrimitive.CheckedState;
  defaultChecked?: CheckboxPrimitive.CheckedState;
  required?: boolean;
  onCheckedChange?: (checked: CheckboxPrimitive.CheckedState) => void;
  asChild?: boolean;
}
export declare function Checkbox(props: CheckboxProps): React.JSX.Element;

// citation

/**
 * A numbered mark after a claim in an answer; pressed, it shows the source: its `title`, where it is (`detail`: a
 * path and line, an address) and an excerpt.
 */
export interface CitationProps {
  index: number;
  title: string;
  detail?: string;
  children?: React.ReactNode;
}
export declare function Citation(props: CitationProps): React.JSX.Element;

/**
 * The sources an answer used, as a titled list.
 */
export interface SourceListProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}
export declare function SourceList(props: SourceListProps): React.JSX.Element;

/**
 * One source in a `SourceList`, with the number its citations carry; `onSelect` opens it.
 */
export interface SourceProps {
  index: number;
  title: string;
  detail?: string;
  onSelect?: () => void;
}
export declare function Source(props: SourceProps): React.JSX.Element;

// cn

/**
 * The names of the opacity tokens, as in `opacity-disabled`; `test/cn.test.mjs` holds them to theme.css.
 */
export declare const opacities: string[];

/**
 * The names the theme gives its sizes, corners, shadows and easings; `test/cn.test.mjs` holds them to theme.css.
 */
export declare const themeScales: { spacing: string[]; radius: string[]; shadow: string[]; ease: string[]; };

/**
 * Joins class names; a later Tailwind class wins over an earlier one of the same group.
 */
export declare const cn: (...inputs: ClassValue[]) => string;

// code-block

/**
 * A block of code, coloured by the theme's syntax roles. A header with the file name, the language and a copy button
 * shows when there is a `title`; without one the copy button appears over the block. Lines are numbered (from
 * `startLine`) unless `lineNumbers` is off; `highlight`, `added` and `removed` mark lines by number, and a `diff`
 * block marks its own + and − lines. A block longer than `collapseAfter` lines opens with a "show more" row.
 */
export interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  copyLabel: string;
  /**
   * @default true
   */
  lineNumbers?: boolean;
  /**
   * @default 1
   */
  startLine?: number;
  /**
   * @default []
   */
  highlight?: readonly number[];
  /**
   * @default []
   */
  added?: readonly number[];
  /**
   * @default []
   */
  removed?: readonly number[];
  /**
   * @default 20
   */
  collapseAfter?: number;
  /**
   * @default "Show {count} more lines"
   */
  moreLabel?: string;
  /**
   * @default "Show fewer lines"
   */
  lessLabel?: string;
  className?: string;
}
export declare function CodeBlock(props: CodeBlockProps): React.JSX.Element;

/**
 * Code inside a sentence: a name, a path, a command.
 */
export interface InlineCodeProps extends React.ComponentPropsWithRef<"code"> {}
export declare function InlineCode(props: InlineCodeProps): React.JSX.Element;

// collapsible

/**
 * A block that shows or hides its content.
 */
export interface CollapsibleProps extends React.ComponentPropsWithRef<"div"> {
  defaultOpen?: boolean;
  open?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  asChild?: boolean;
}
export declare function Collapsible(props: CollapsibleProps): React.JSX.Element;

/**
 * What opens and closes the block.
 */
export interface CollapsibleTriggerProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function CollapsibleTrigger(props: CollapsibleTriggerProps): React.JSX.Element;

/**
 * The content shown while the block is open.
 */
export interface CollapsibleContentProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  asChild?: boolean;
}
export declare function CollapsibleContent(props: CollapsibleContentProps): React.JSX.Element;

// command-card

/**
 * A command the agent ran, as a card: its state, the command after a prompt sign, the exit code when it is not 0, how
 * long it took, a copy button and, with `onRerun`, a button that runs it again. With `output` the card opens on what
 * the command printed, ANSI colours kept. `exitLabel` words the exit code, with `{code}` for the number.
 */
export interface CommandCardProps {
  command: string;
  status: RunStatus;
  exitCode?: number;
  duration?: string;
  output?: string;
  outputLabel: string;
  copyLabel: string;
  onRerun?: () => void;
  /**
   * @default "Run again"
   */
  rerunLabel?: string;
  /**
   * @default "exit {code}"
   */
  exitLabel?: string;
  /**
   * @default false
   */
  defaultOpen?: boolean;
  className?: string;
}
export declare function CommandCard(props: CommandCardProps): React.JSX.Element;

// composer

/**
 * One completion of what is being written: its text and a line about it.
 */
export declare const ComposerOption: any;

/**
 * The completions offered while something is written (commands, mentions).
 */
export declare const ComposerOptions: any;

/**
 * Where a message is written: a raised field that grows with its text, tools on the left of its bottom row and the
 * send button on the right. Enter sends, Shift+Enter breaks the line. While `busy` with nothing written, the send
 * button stops the answer instead. `options` opens a list over the field, moved with the arrow keys; `attachments`
 * are the chips of what goes along, and `ready` lets them be sent without text.
 */
export interface ComposerProps {
  value: string;
  /**
   * Takes the new text and where the caret stands in it.
   */
  onValueChange: (value: string, caret: number) => void;
  onSubmit: (value: string) => void;
  onStop?: () => void;
  onPaste?: (event: ClipboardEvent<HTMLTextAreaElement>) => void;
  /**
   * @default false
   */
  busy?: boolean;
  /**
   * @default false
   */
  ready?: boolean;
  placeholder: string;
  sendLabel: string;
  stopLabel: string;
  options?: ComposerOptions;
  attachments?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  tools?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  className?: string;
}
export declare function Composer(props: ComposerProps): React.JSX.Element;

// copy-button

/**
 * A small button that copies `text` and shows a tick for a moment; `label` names it for assistive technology and
 * `copiedLabel` is read out once the text is copied.
 */
export interface CopyButtonProps {
  text: string;
  label: string;
  /**
   * @default label
   */
  copiedLabel?: string;
  className?: string;
}
export declare function CopyButton(props: CopyButtonProps): React.JSX.Element;

// empty-state

/**
 * What a place holds when it holds nothing yet: what is missing and what to do next, with the action to do it.
 * `icon` sits above the title, in a raised tile unless the theme leaves it bare.
 */
export interface EmptyStateProps {
  title: string;
  hint?: string;
  icon?: IconType;
  children?: React.ReactNode;
}
export declare function EmptyState(props: EmptyStateProps): React.JSX.Element;

// entity

/**
 * One thing in a list (a project, a source, a person): `leading` (an avatar or icon), a `title` and a line under it on
 * the left, and `trailing` (a time, a status, actions) on the right. `loading` shows its shape before the data comes.
 */
export interface EntityProps {
  leading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  title?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  loading?: boolean;
  className?: string;
}
export declare function Entity(props: EntityProps): React.JSX.Element;

/**
 * Entities one under the other, split by hairlines.
 */
export interface EntityListProps {
  className?: string;
  children: React.ReactNode;
}
export declare function EntityList(props: EntityListProps): React.JSX.Element;

// error-card

/**
 * A failure that stops a whole area (an answer that could not be made, a scan that broke): the icon, the `title`, a
 * line of what to do, and an `action` to try again.
 */
export interface ErrorCardProps {
  title: ReactNode;
  children?: React.ReactNode;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  className?: string;
}
export declare function ErrorCard(props: ErrorCardProps): React.JSX.Element;

// error-text

/**
 * What went wrong, said in one red line under or beside what it concerns; `label` names the place in bold first.
 */
export interface ErrorTextProps extends React.ComponentPropsWithRef<"p"> {
  label?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function ErrorText(props: ErrorTextProps): React.JSX.Element;

// field

/**
 * One control with its label above, a description under it and, when `error` is set, the error in its place. The
 * single child (an input, a select trigger, a textarea) gets the id, `aria-describedby` and `aria-invalid`.
 */
export interface FieldProps {
  label: ReactNode;
  description?: string | number | bigint | boolean | ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  error?: string | number | bigint | boolean | ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
  className?: string;
}
export declare function Field(props: FieldProps): React.JSX.Element;

// fieldset

/**
 * Related controls in one framed group: the legend and a line under it, the controls, and a sunken footer for a hint
 * and the actions. `disabled` turns every control inside off at once.
 */
export interface FieldsetProps extends React.ComponentPropsWithRef<"fieldset"> {
  legend: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  footer?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function Fieldset(props: FieldsetProps): React.JSX.Element;

// form-step

/**
 * One numbered part of a page that is filled in from top to bottom.
 */
export interface FormStepProps {
  step: number;
  title: string;
  children: React.ReactNode;
}
export declare function FormStep(props: FormStepProps): React.JSX.Element;

// frequency-strip

/**
 * How often something comes up in one part of a work: not at all, now and then, or often.
 */
export declare const Frequency: any;

/**
 * Where in a work something comes up: a cell for each part (a chapter, a page), darker the more often it is there. It
 * shows a pattern, not numbers; `label` says what the pattern is, for assistive technology.
 */
export interface FrequencyStripProps {
  /**
   * What the strip shows, in words ("Hands shake: in 9 of 14 chapters").
   */
  label: string;
  parts: readonly Frequency[];
  className?: string;
}
export declare function FrequencyStrip(props: FrequencyStripProps): React.JSX.Element;

// gauge

/**
 * A share from 0 to 100 as a ring with a gap at the top. `tone` colours it; `auto` goes from danger through warning
 * to success as the share grows. `showValue` prints the number inside (not at the small size); `label` names the
 * share for assistive technology.
 */
export interface GaugeProps {
  /**
   * @default "default"
   */
  size?: "default" | "sm" | "lg";
  value: number;
  label: string;
  /**
   * @default "auto"
   */
  tone?: "warning" | "auto" | "danger" | "success" | "accent";
  /**
   * @default false
   */
  showValue?: boolean;
  className?: string;
}
export declare function Gauge(props: GaugeProps): React.JSX.Element;

// highlight-picker

/**
 * The colours a reader marks a passage with.
 */
export declare const highlightColours: readonly ["yellow", "red", "green", "blue"];

/**
 * A colour of a highlight.
 */
export declare const HighlightColour: any;

/**
 * The highlight colours in a row, the one in use on a raised ground; a tap picks one, a tap on the one in use takes it off.
 */
export interface HighlightPickerProps {
  /**
   * The group's name for assistive technology.
   */
  label: string;
  /**
   * Each colour's name for assistive technology.
   */
  names: Readonly<Record<"yellow" | "red" | "green" | "blue", string>>;
  value?: "yellow" | "red" | "green" | "blue";
  onValueChange: (value: HighlightColour | undefined) => void;
  className?: string;
}
export declare function HighlightPicker(props: HighlightPickerProps): React.JSX.Element;

// highlight

/**
 * One coloured run of text in a line.
 */
export declare const Token: any;

/**
 * Text-mate scopes on the syntax roles, each role named after the tree-sitter capture it stands for.
 */
export declare const theme: ThemeRegistration;

/**
 * The languages a block can be highlighted in, by their usual names in a code fence.
 */
export declare const languages: Record<string, DynamicImportLanguageRegistration>;

/**
 * The language a fence's name stands for, when it is one the blocks highlight.
 */
export declare const languageOf: (name: string | undefined) => string | undefined;

/**
 * The coloured lines of `code` in `language`, or `undefined` when the language is not one the blocks highlight.
 */
export declare const highlight: (code: string, language: string | undefined) => Promise<Token[][] | undefined>;

// icon-button

/**
 * A button that shows only an icon: `label` names it for assistive technology and in its tooltip, which needs a
 * `TooltipProvider` above it.
 */
export interface IconButtonProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
  /**
   * @default "ghost"
   */
  variant?: "default" | "warning" | "link" | "accent" | "secondary" | "outline" | "ghost" | "destructive" | "danger-solid";
  /**
   * @default "icon"
   */
  size?: "icon" | "default" | "sm" | "lg" | "xl" | "icon-sm" | "icon-xs";
  label: string;
}
export declare function IconButton(props: IconButtonProps): React.JSX.Element;

// icons

/**
 * An icon of the set: one colour, that of the text around it, 24 pixels unless a class gives it a size.
 */
export declare const IconType: any;

export declare const ALargeSmallIcon: IconType;

export declare const AlignCenterHorizontalIcon: IconType;

export declare const AlignCenterVerticalIcon: IconType;

export declare const AlignEndHorizontalIcon: IconType;

export declare const AlignEndVerticalIcon: IconType;

export declare const AlignStartHorizontalIcon: IconType;

export declare const AlignStartVerticalIcon: IconType;

export declare const AppWindowIcon: IconType;

export declare const AppWindowSolidIcon: IconType;

export declare const ArchiveIcon: IconType;

export declare const ArchiveSolidIcon: IconType;

export declare const ArrowDownIcon: IconType;

export declare const ArrowLeftRightIcon: IconType;

export declare const ArrowLeftIcon: IconType;

export declare const ArrowRightIcon: IconType;

export declare const ArrowUpDownIcon: IconType;

export declare const ArrowUpRightIcon: IconType;

export declare const ArrowUpIcon: IconType;

export declare const AtSignIcon: IconType;

export declare const BellIcon: IconType;

export declare const BellSolidIcon: IconType;

export declare const BellOffIcon: IconType;

export declare const BoldIcon: IconType;

export declare const BoldSolidIcon: IconType;

export declare const BookOpenIcon: IconType;

export declare const BookOpenSolidIcon: IconType;

export declare const BookmarkIcon: IconType;

export declare const BookmarkSolidIcon: IconType;

export declare const BotIcon: IconType;

export declare const BotSolidIcon: IconType;

export declare const BringToFrontIcon: IconType;

export declare const BugIcon: IconType;

export declare const BugSolidIcon: IconType;

export declare const CalendarIcon: IconType;

export declare const CalendarSolidIcon: IconType;

export declare const CameraIcon: IconType;

export declare const CameraSolidIcon: IconType;

export declare const CameraOffIcon: IconType;

export declare const CatIcon: IconType;

export declare const CatSolidIcon: IconType;

export declare const CheckIcon: IconType;

export declare const ChevronDownIcon: IconType;

export declare const ChevronLeftIcon: IconType;

export declare const ChevronRightIcon: IconType;

export declare const ChevronUpIcon: IconType;

export declare const ChevronsUpDownIcon: IconType;

export declare const CircleAlertIcon: IconType;

export declare const CircleAlertSolidIcon: IconType;

export declare const CircleCheckIcon: IconType;

export declare const CircleCheckSolidIcon: IconType;

export declare const CircleDashedIcon: IconType;

export declare const CircleDollarSignIcon: IconType;

export declare const CircleDollarSignSolidIcon: IconType;

export declare const CircleDotIcon: IconType;

export declare const CircleDotSolidIcon: IconType;

export declare const CirclePauseIcon: IconType;

export declare const CirclePauseSolidIcon: IconType;

export declare const CirclePlayIcon: IconType;

export declare const CirclePlaySolidIcon: IconType;

export declare const CircleQuestionMarkIcon: IconType;

export declare const CircleQuestionMarkSolidIcon: IconType;

export declare const CircleStopIcon: IconType;

export declare const CircleStopSolidIcon: IconType;

export declare const CircleXIcon: IconType;

export declare const CircleXSolidIcon: IconType;

export declare const CircleIcon: IconType;

export declare const CircleSolidIcon: IconType;

export declare const ClipboardCheckIcon: IconType;

export declare const ClipboardCheckSolidIcon: IconType;

export declare const ClipboardIcon: IconType;

export declare const ClipboardSolidIcon: IconType;

export declare const ClockIcon: IconType;

export declare const ClockSolidIcon: IconType;

export declare const CloudIcon: IconType;

export declare const CloudSolidIcon: IconType;

export declare const CloudOffIcon: IconType;

export declare const CodeIcon: IconType;

export declare const Columns2Icon: IconType;

export declare const Columns2SolidIcon: IconType;

export declare const CopyPlusIcon: IconType;

export declare const CopyIcon: IconType;

export declare const CopySolidIcon: IconType;

export declare const CropIcon: IconType;

export declare const DatabaseIcon: IconType;

export declare const DownloadIcon: IconType;

export declare const DropletIcon: IconType;

export declare const DropletSolidIcon: IconType;

export declare const DropletOffIcon: IconType;

export declare const EllipsisVerticalIcon: IconType;

export declare const EllipsisIcon: IconType;

export declare const EraserIcon: IconType;

export declare const ExternalLinkIcon: IconType;

export declare const EyeIcon: IconType;

export declare const EyeSolidIcon: IconType;

export declare const EyeOffIcon: IconType;

export declare const FastForwardIcon: IconType;

export declare const FastForwardSolidIcon: IconType;

export declare const FileCheckIcon: IconType;

export declare const FileCheckSolidIcon: IconType;

export declare const FileCodeIcon: IconType;

export declare const FileCodeSolidIcon: IconType;

export declare const FileTextIcon: IconType;

export declare const FileTextSolidIcon: IconType;

export declare const FileIcon: IconType;

export declare const FileSolidIcon: IconType;

export declare const FlagIcon: IconType;

export declare const FlagSolidIcon: IconType;

export declare const FlipHorizontalIcon: IconType;

export declare const FlipVerticalIcon: IconType;

export declare const FolderGitIcon: IconType;

export declare const FolderGitSolidIcon: IconType;

export declare const FolderOpenIcon: IconType;

export declare const FolderIcon: IconType;

export declare const FolderSolidIcon: IconType;

export declare const FunnelIcon: IconType;

export declare const FunnelSolidIcon: IconType;

export declare const GitCommitHorizontalIcon: IconType;

export declare const GlobeIcon: IconType;

export declare const GripVerticalIcon: IconType;

export declare const HandIcon: IconType;

export declare const HardDriveIcon: IconType;

export declare const HardDriveSolidIcon: IconType;

export declare const HashIcon: IconType;

export declare const HeadphonesIcon: IconType;

export declare const HeartIcon: IconType;

export declare const HeartSolidIcon: IconType;

export declare const HighlighterIcon: IconType;

export declare const HistoryIcon: IconType;

export declare const HistorySolidIcon: IconType;

export declare const HouseIcon: IconType;

export declare const HouseSolidIcon: IconType;

export declare const ImageIcon: IconType;

export declare const ImageSolidIcon: IconType;

export declare const ImagesIcon: IconType;

export declare const ImagesSolidIcon: IconType;

export declare const InboxIcon: IconType;

export declare const InboxSolidIcon: IconType;

export declare const InfoIcon: IconType;

export declare const InfoSolidIcon: IconType;

export declare const ItalicIcon: IconType;

export declare const ItalicSolidIcon: IconType;

export declare const KeyboardIcon: IconType;

export declare const KeyboardSolidIcon: IconType;

export declare const KeyboardOffIcon: IconType;

export declare const LanguagesIcon: IconType;

export declare const LayersIcon: IconType;

export declare const LayersSolidIcon: IconType;

export declare const LayoutGridIcon: IconType;

export declare const LayoutGridSolidIcon: IconType;

export declare const LibraryIcon: IconType;

export declare const LightbulbIcon: IconType;

export declare const LightbulbSolidIcon: IconType;

export declare const LinkIcon: IconType;

export declare const ListChecksIcon: IconType;

export declare const ListOrderedIcon: IconType;

export declare const ListIcon: IconType;

export declare const LoaderCircleIcon: IconType;

export declare const LoaderIcon: IconType;

export declare const LockOpenIcon: IconType;

export declare const LockOpenSolidIcon: IconType;

export declare const LockIcon: IconType;

export declare const LockSolidIcon: IconType;

export declare const LockOffIcon: IconType;

export declare const LogInIcon: IconType;

export declare const LogOutIcon: IconType;

export declare const MagnetIcon: IconType;

export declare const MagnetSolidIcon: IconType;

export declare const Maximize2Icon: IconType;

export declare const MaximizeIcon: IconType;

export declare const MenuIcon: IconType;

export declare const MessageCircleQuestionMarkIcon: IconType;

export declare const MessageCircleQuestionMarkSolidIcon: IconType;

export declare const MessageSquareIcon: IconType;

export declare const MessageSquareSolidIcon: IconType;

export declare const MicIcon: IconType;

export declare const MicSolidIcon: IconType;

export declare const MicOffIcon: IconType;

export declare const MinusIcon: IconType;

export declare const MonitorIcon: IconType;

export declare const MonitorSolidIcon: IconType;

export declare const MoonIcon: IconType;

export declare const MoonSolidIcon: IconType;

export declare const MousePointer2Icon: IconType;

export declare const MousePointer2SolidIcon: IconType;

export declare const MousePointerClickIcon: IconType;

export declare const MousePointerClickOffIcon: IconType;

export declare const MoveUpRightIcon: IconType;

export declare const PackageIcon: IconType;

export declare const PackageSolidIcon: IconType;

export declare const PaintBucketIcon: IconType;

export declare const PaletteIcon: IconType;

export declare const PaletteSolidIcon: IconType;

export declare const PanelRightIcon: IconType;

export declare const PanelTopIcon: IconType;

export declare const PanelTopSolidIcon: IconType;

export declare const PaperclipIcon: IconType;

export declare const PauseIcon: IconType;

export declare const PauseSolidIcon: IconType;

export declare const PawPrintIcon: IconType;

export declare const PencilIcon: IconType;

export declare const PencilSolidIcon: IconType;

export declare const PencilOffIcon: IconType;

export declare const PhoneIcon: IconType;

export declare const PhoneSolidIcon: IconType;

export declare const PinIcon: IconType;

export declare const PinSolidIcon: IconType;

export declare const PinOffIcon: IconType;

export declare const PipetteIcon: IconType;

export declare const PlayIcon: IconType;

export declare const PlaySolidIcon: IconType;

export declare const PlusIcon: IconType;

export declare const RectangleHorizontalIcon: IconType;

export declare const RectangleHorizontalSolidIcon: IconType;

export declare const Redo2Icon: IconType;

export declare const RefreshCwIcon: IconType;

export declare const RotateCcwIcon: IconType;

export declare const RotateCwIcon: IconType;

export declare const RulerIcon: IconType;

export declare const SaveIcon: IconType;

export declare const SaveSolidIcon: IconType;

export declare const ScanIcon: IconType;

export declare const ScissorsIcon: IconType;

export declare const SearchIcon: IconType;

export declare const SendToBackIcon: IconType;

export declare const SendIcon: IconType;

export declare const SendSolidIcon: IconType;

export declare const Settings2Icon: IconType;

export declare const SettingsIcon: IconType;

export declare const SettingsSolidIcon: IconType;

export declare const Share2Icon: IconType;

export declare const ShareIcon: IconType;

export declare const ShieldCheckIcon: IconType;

export declare const ShieldCheckSolidIcon: IconType;

export declare const ShrinkIcon: IconType;

export declare const SkipBackIcon: IconType;

export declare const SkipBackSolidIcon: IconType;

export declare const SkipForwardIcon: IconType;

export declare const SkipForwardSolidIcon: IconType;

export declare const SlashIcon: IconType;

export declare const SlidersHorizontalIcon: IconType;

export declare const SparklesIcon: IconType;

export declare const SquarePenIcon: IconType;

export declare const SquarePenSolidIcon: IconType;

export declare const SquareIcon: IconType;

export declare const SquareSolidIcon: IconType;

export declare const StarIcon: IconType;

export declare const StarSolidIcon: IconType;

export declare const SunDimIcon: IconType;

export declare const SunIcon: IconType;

export declare const SunSolidIcon: IconType;

export declare const TagIcon: IconType;

export declare const TagSolidIcon: IconType;

export declare const TerminalIcon: IconType;

export declare const TextAlignCenterIcon: IconType;

export declare const TextAlignCenterSolidIcon: IconType;

export declare const TextAlignEndIcon: IconType;

export declare const TextAlignEndSolidIcon: IconType;

export declare const TextAlignStartIcon: IconType;

export declare const TextAlignStartSolidIcon: IconType;

export declare const TextCursorInputIcon: IconType;

export declare const TimerIcon: IconType;

export declare const TimerSolidIcon: IconType;

export declare const TrashIcon: IconType;

export declare const TrashSolidIcon: IconType;

export declare const TriangleAlertIcon: IconType;

export declare const TriangleAlertSolidIcon: IconType;

export declare const TypeIcon: IconType;

export declare const Undo2Icon: IconType;

export declare const UndoIcon: IconType;

export declare const UploadIcon: IconType;

export declare const UserIcon: IconType;

export declare const UserSolidIcon: IconType;

export declare const UsersIcon: IconType;

export declare const UsersSolidIcon: IconType;

export declare const VideoIcon: IconType;

export declare const VideoSolidIcon: IconType;

export declare const VideoOffIcon: IconType;

export declare const Volume2Icon: IconType;

export declare const Volume2SolidIcon: IconType;

export declare const Volume2OffIcon: IconType;

export declare const VolumeXIcon: IconType;

export declare const VolumeXSolidIcon: IconType;

export declare const WebcamIcon: IconType;

export declare const WebcamSolidIcon: IconType;

export declare const WebcamOffIcon: IconType;

export declare const WifiIcon: IconType;

export declare const WifiOffIcon: IconType;

export declare const XIcon: IconType;

export declare const ZapIcon: IconType;

export declare const ZapSolidIcon: IconType;

export declare const ZoomInIcon: IconType;

export declare const ZoomOutIcon: IconType;

// input

/**
 * A single-line text field in three heights. `leading` and `trailing` sit inside its frame: text ("https://", ".md")
 * shows in a sunken box split off by a hairline, anything else (an icon, a button, a key) sits on the field itself.
 */
export interface InputProps extends React.ComponentPropsWithRef<"input"> {
  /**
   * @default "default"
   */
  size?: "default" | "sm" | "lg";
  leading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * Draws no frame and no ground, for a field that is the title of a screen: the `field` of a `ScreenHeader`.
   * @default false
   */
  bare?: boolean;
}
export declare function Input(props: InputProps): React.JSX.Element;

/**
 * A search field: the magnifier in front, a clear button (`clearLabel`) once something is typed, and `shortcut` (a
 * `Kbd` pair) while it is empty.
 */
export interface SearchInputProps extends React.ComponentPropsWithRef<"input"> {
  size?: "default" | "sm" | "lg";
  /**
   * Draws no frame and no ground, for a field that is the title of a screen: the `field` of a `ScreenHeader`.
   * @default false
   */
  bare?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  clearLabel: string;
  shortcut?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function SearchInput(props: SearchInputProps): React.JSX.Element;

// json-view

/**
 * A JSON value as a tree that opens and closes, in the syntax colours: levels above `openDepth` start open (1 opens
 * only the top level). Text stays selectable.
 */
export interface JsonViewProps {
  value: Json;
  /**
   * @default 1
   */
  openDepth?: number;
  label: string;
  className?: string;
}
export declare function JsonView(props: JsonViewProps): React.JSX.Element;

// kbd

/**
 * A key or a key combination, as the keyboard shows it: one `Kbd` per key.
 */
export interface KbdProps extends React.ComponentPropsWithRef<"kbd"> {}
export declare function Kbd(props: KbdProps): React.JSX.Element;

// label

/**
 * The name of a control, read out with it; a field's label sits above its control.
 */
export interface LabelProps extends React.ComponentPropsWithRef<"label"> {
  asChild?: boolean;
}
export declare function Label(props: LabelProps): React.JSX.Element;

// loading-dots

/**
 * Three dots that pulse in turn while something is on its way, or with `bounce` grow and shrink in turn; `label` is read
 * out in their place.
 */
export interface LoadingDotsProps {
  label: string;
  /**
   * @default false
   */
  bounce?: boolean;
  className?: string;
}
export declare function LoadingDots(props: LoadingDotsProps): React.JSX.Element;

// margin-row

/**
 * Lines of a text with a margin beside each, split by hairlines: what a line says, and what it rests on.
 */
export interface MarginRowsProps {
  children: React.ReactNode;
}
export declare function MarginRows(props: MarginRowsProps): React.JSX.Element;

/**
 * One line and its `margin`; `marked` puts the waiting colour on the line between them.
 */
export interface MarginRowProps {
  id?: string;
  margin?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  marked?: boolean;
  children: React.ReactNode;
}
export declare function MarginRow(props: MarginRowProps): React.JSX.Element;

// markdown

/**
 * The marks of an answer that stand for something else, such as the code of a source.
 */
export declare const Citations: any;

/**
 * The links of an answer that the app opens itself, such as a page of its own.
 */
export declare const AppLinks: any;

/**
 * Markdown from the model, CJK aware. Fenced code is drawn by `CodeBlock` (a fence's meta may give
 * `title="file.ts"` and `{2,5-7}` for marked lines) and inline code by `InlineCode`, so an answer's code looks like
 * every other code block. `streaming` renders unfinished blocks (an open code fence, half a table) as they will end
 * up, so text does not jump while it arrives; `copyLabel` names the copy button of each block.
 * `citations` draws the marks of an answer, such as the codes of its sources, as elements; code keeps its text.
 * `links` lets the app draw the links that lead into itself.
 */
export interface MarkdownProps {
  text: string;
  /**
   * @default false
   */
  streaming?: boolean;
  /**
   * @default "Copy code"
   */
  copyLabel?: string;
  citations?: Citations;
  links?: AppLinks;
  className?: string;
}
export declare function Markdown(props: MarkdownProps): React.JSX.Element;

// message

/**
 * One turn of a conversation. The person's words sit in a raised bubble on the right; the assistant's answer runs
 * the full width with no frame (`sender` names who wrote it). `actions` (copy, edit, retry) follow in a quiet row,
 * under the person's words only while they are pointed at.
 */
export interface MessageProps extends React.ComponentPropsWithRef<"div"> {
  sender: "user" | "assistant";
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function Message(props: MessageProps): React.JSX.Element;

/**
 * A column of messages at the chat measure, centred in its pane.
 */
export interface ConversationProps extends React.ComponentPropsWithRef<"div"> {}
export declare function Conversation(props: ConversationProps): React.JSX.Element;

// middle-truncate

/**
 * Text that is cut in the middle when it does not fit, so both ends stay readable: branch names, paths, ids. `keep`
 * is how many characters of the end always show; the full text is in the title.
 */
export interface MiddleTruncateProps {
  text: string;
  keep?: number;
  /**
   * @default false
   */
  mono?: boolean;
  className?: string;
}
export declare function MiddleTruncate(props: MiddleTruncateProps): React.JSX.Element;

// moved

/**
 * Puts the item at `from` where `to` is.
 */
export declare const moved: <T>(items: readonly T[], from: number, to: number) => readonly T[];

// note

/**
 * A line that asks for attention or adds a fact: an icon, an optional bold `label` ("Note:"), the text, and an
 * `action` (a small button) on the right. `variant` colours it by the status it reports.
 */
export interface NoteProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * @default "default"
   */
  variant?: "default" | "warning" | "danger" | "success" | "info";
  /**
   * @default "default"
   */
  size?: "default" | "sm";
  label?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function Note(props: NoteProps): React.JSX.Element;

// progress

/**
 * A bar that fills to `value` percent; `tone` says how good that is, as for a disk that runs full.
 */
export interface ProgressProps extends React.ComponentPropsWithRef<"div"> {
  value?: number;
  max?: number;
  getValueLabel?: (value: number, max: number) => string;
  asChild?: boolean;
  /**
   * @default "accent"
   */
  tone?: "warning" | "danger" | "success" | "accent";
}
export declare function Progress(props: ProgressProps): React.JSX.Element;

// radio-group

/**
 * A set of choices of which one is picked.
 */
export interface RadioGroupProps extends React.ComponentPropsWithRef<"div"> {
  name?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
  dir?: Direction;
  orientation?: Orientation;
  loop?: boolean;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  asChild?: boolean;
}
export declare function RadioGroup(props: RadioGroupProps): React.JSX.Element;

/**
 * One choice: a round mark with a dot when picked.
 */
export interface RadioGroupItemProps extends React.ComponentPropsWithRef<"button"> {
  value: string;
  asChild?: boolean;
  checked?: boolean;
  required?: boolean;
}
export declare function RadioGroupItem(props: RadioGroupItemProps): React.JSX.Element;

// reasoning

/**
 * The assistant's thinking, folded under one quiet line: `label` reads "Thinking" while `streaming` (and pulses),
 * then how long it took. Opened, the text runs along a guide line.
 */
export interface ReasoningProps {
  label: string;
  /**
   * @default false
   */
  streaming?: boolean;
  /**
   * @default false
   */
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}
export declare function Reasoning(props: ReasoningProps): React.JSX.Element;

// region-map

/**
 * A map of what a workspace holds, each part a region; the parts come largest first.
 */
export interface RegionMapProps {
  children: React.ReactNode;
}
export declare function RegionMap(props: RegionMapProps): React.JSX.Element;

/**
 * One region: its `title`, a line under it, a mark at the end of the row, what lies in it (`children`) and at its foot
 * how much of it is covered (`share` from 0 to 1, worded by `shareLabel`). `index` is its place in the map; `empty`
 * draws a part nothing has been written about.
 */
export interface RegionProps {
  index: number;
  title: ReactNode;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  mark?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  share?: number;
  shareLabel?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  empty?: boolean;
  children?: React.ReactNode;
}
export declare function Region(props: RegionProps): React.JSX.Element;

/**
 * The mark of a region where it is named outside the map, in the colour `index` gives it there.
 */
export interface RegionDotProps {
  index: number;
}
export declare function RegionDot(props: RegionDotProps): React.JSX.Element;

/**
 * One thing in a region: its name, and a count at the end.
 */
export interface RegionItemProps {
  children: React.ReactNode;
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function RegionItem(props: RegionItemProps): React.JSX.Element;

// relative-time

/**
 * `date` against `now` in the largest unit that fits ("5 minutes ago", "yesterday", "in 2 days").
 */
export declare const relativeTime: (date: number, now: number, locale?: string) => string;

/**
 * A time told as how long ago it was; hovering or focusing shows the exact local time and the UTC time under
 * `localLabel` and `utcLabel`. `now` fixes the reference time (tests, stories); it defaults to the clock.
 */
export interface RelativeTimeProps {
  date: number | Date;
  now?: number;
  locale?: string;
  localLabel: string;
  utcLabel: string;
  className?: string;
}
export declare function RelativeTime(props: RelativeTimeProps): React.JSX.Element;

// request-card

/**
 * What the agent waits for, in the composer's place: a permission or a question. The `title`, what it is about
 * (`children`) and the answers (`actions`), which a phone stacks at full width; `onClose` puts it off without answering.
 */
export interface RequestCardProps {
  title: string;
  actions: ReactNode;
  closeLabel: string;
  onClose: () => void;
  children?: React.ReactNode;
}
export declare function RequestCard(props: RequestCardProps): React.JSX.Element;

// section-header

/**
 * A section's heading in the label style, with an optional icon and an action or link at its end.
 */
export interface SectionHeaderProps {
  title: string;
  icon?: IconType;
  /**
   * The heading's id, for the section's `aria-labelledby`.
   */
  id?: string;
  children?: React.ReactNode;
}
export declare function SectionHeader(props: SectionHeaderProps): React.JSX.Element;

/**
 * The heading of a page's main part: its title, a line of facts beside it and a link (`children`) at the end.
 */
export interface SectionTitleProps {
  title: string;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children?: React.ReactNode;
}
export declare function SectionTitle(props: SectionTitleProps): React.JSX.Element;

// segmented

/**
 * One choice of a few, all in sight, in a sunken track with the chosen one raised: a view, a density. It is a group of
 * radio buttons; `Tabs` with `segmented` is for switching panels. On a phone it
 * fills the width in equal parts, as it does with `fill` anywhere.
 */
export interface SegmentedProps {
  /**
   * The group's name for screen readers.
   */
  label: string;
  value: Value;
  /**
   * With an `icon` only that is seen, and the label is its tooltip and its name for screen readers, unless `labels`.
   */
  options: readonly { readonly value: Value; readonly label: ReactNode; readonly icon?: ReactNode; }[];
  onValueChange: (value: Value) => void;
  /**
   * @default false
   */
  disabled?: boolean;
  /**
   * @default false
   */
  fill?: boolean;
  /**
   * Shows the label after the icon.
   * @default false
   */
  labels?: boolean;
  className?: string;
}
export declare function Segmented(props: SegmentedProps): React.JSX.Element;

// select

/**
 * A choice of one value from a list.
 */
export interface SelectProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  dir?: Direction;
  name?: string;
  autoComplete?: string;
  disabled?: boolean;
  required?: boolean;
  form?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export declare function Select(props: SelectProps): React.JSX.Element;

/**
 * The chosen value, or the placeholder.
 */
export interface SelectValueProps extends React.ComponentPropsWithRef<"span"> {
  placeholder?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  asChild?: boolean;
}
export declare function SelectValue(props: SelectValueProps): React.JSX.Element;

/**
 * The button that opens the list.
 */
export interface SelectTriggerProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
  /**
   * @default "default"
   */
  size?: "default" | "sm" | "lg";
  /**
   * `ghost` has no frame: a choice inside a toolbar or a composer.
   * @default "field"
   */
  variant?: "ghost" | "field";
}
export declare function SelectTrigger(props: SelectTriggerProps): React.JSX.Element;

/**
 * Choices that belong together, under a `SelectLabel`.
 */
export interface SelectGroupProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
}
export declare function SelectGroup(props: SelectGroupProps): React.JSX.Element;

/**
 * The title of a `SelectGroup`.
 */
export interface SelectLabelProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
}
export declare function SelectLabel(props: SelectLabelProps): React.JSX.Element;

/**
 * The list of choices.
 */
export interface SelectContentProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  /**
   * Event handler called when auto-focusing on close.
   * Can be prevented.
   */
  onCloseAutoFocus?: (event: Event) => void;
  /**
   * Event handler called when the escape key is down.
   * Can be prevented.
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  /**
   * @default "popper"
   */
  position?: Position;
  asChild?: boolean;
  side?: "left" | "right" | "top" | "bottom";
  sideOffset?: number;
  align?: "center" | "start" | "end";
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"left" | "right" | "top" | "bottom", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
}
export declare function SelectContent(props: SelectContentProps): React.JSX.Element;

/**
 * One choice; `description` shows under it in the list but not in the trigger.
 */
export interface SelectItemProps extends React.ComponentPropsWithRef<"div"> {
  value: string;
  disabled?: boolean;
  textValue?: string;
  asChild?: boolean;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function SelectItem(props: SelectItemProps): React.JSX.Element;

// separator

/**
 * A line between groups of content.
 */
export interface SeparatorProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Either `vertical` or `horizontal`. Defaults to `horizontal`.
   * @default "horizontal"
   */
  orientation?: Orientation;
  /**
   * Whether or not the component is purely decorative. When true, accessibility-related attributes
   * are updated so that the rendered element is removed from the accessibility tree.
   * @default true
   */
  decorative?: boolean;
  asChild?: boolean;
}
export declare function Separator(props: SeparatorProps): React.JSX.Element;

// show-more

/**
 * The control under a cut list or text: a pill on a hairline that says `moreLabel` or `lessLabel`. It does not
 * hide anything itself; the caller shows more when `expanded` turns true.
 */
export interface ShowMoreProps {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  moreLabel: string;
  lessLabel: string;
  /**
   * @default true
   */
  line?: boolean;
  className?: string;
}
export declare function ShowMore(props: ShowMoreProps): React.JSX.Element;

// skeleton

/**
 * A pulsing block standing in for content that is loading; with `shine` a light runs over it instead.
 */
export interface SkeletonProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * @default false
   */
  shine?: boolean;
}
export declare function Skeleton(props: SkeletonProps): React.JSX.Element;

// slider

/**
 * `aria-label` names each thumb, which is the control assistive technology reaches.
 */
export interface SliderProps extends React.ComponentPropsWithRef<"span"> {
  name?: string;
  disabled?: boolean;
  orientation?: Orientation;
  dir?: Direction;
  min?: number;
  max?: number;
  step?: number;
  minStepsBetweenThumbs?: number;
  /**
   * When `true`, thumbs keep their relative order and won't cross over one
   * another while dragging. Each thumb is constrained to the values of its
   * neighbors instead of swapping positions when dragged past them.
   */
  preserveThumbOrder?: boolean;
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  inverted?: boolean;
  form?: string;
  asChild?: boolean;
}
export declare function Slider(props: SliderProps): React.JSX.Element;

// snippet

/**
 * A command to copy and run: one line or a few, each after a prompt sign unless `prompt` is off, with a copy button
 * that copies the commands without their prompts.
 */
export interface SnippetProps {
  text: string | readonly string[];
  /**
   * @default true
   */
  prompt?: boolean;
  copyLabel: string;
  className?: string;
}
export declare function Snippet(props: SnippetProps): React.JSX.Element;

// status-card

/**
 * What a workspace is doing or waits for, at the top of its page: a `title` behind the state's dot, a fact at the
 * end of the row (`trailing`: a cost, a time), a text and the `actions` that move it on. The left edge takes the
 * state's colour.
 */
export interface StatusCardProps {
  status: RunStatus;
  title: ReactNode;
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children?: React.ReactNode;
}
export declare function StatusCard(props: StatusCardProps): React.JSX.Element;

// status

/**
 * The states a step of work goes through.
 */
export declare const RunStatus: any;

/**
 * A spinning ring for work under way; `label` names it for assistive technology.
 */
export interface SpinnerProps {
  label: string;
  className?: string;
}
export declare function Spinner(props: SpinnerProps): React.JSX.Element;

/**
 * A small round dot for a state beside a name: a session, a deployment, a server.
 */
export interface StatusDotProps extends React.ComponentPropsWithRef<"span"> {
  status: RunStatus;
}
export declare function StatusDot(props: StatusDotProps): React.JSX.Element;

/**
 * The icon of a state at the head of a row: a dashed ring, a spinner, a tick or a cross.
 */
export interface StatusIconProps {
  status: RunStatus;
  className?: string;
}
export declare function StatusIcon(props: StatusIconProps): React.JSX.Element;

// styles

/**
 * The keyboard focus ring of a control.
 */
export declare const focusRing: "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-line-focus";

/**
 * The border and focus of a text field: a hairline like every other, stronger under the pointer, that turns to
 * the focus colour with a soft halo.
 */
export declare const fieldFrame: "border border-line-subtle hover:border-line-strong bg-surface-ground text-text-primary outline-none transition-[color,border-color,box-shadow] ease-fade placeholder:text-text-tertiary focus-visible:border-line-focus focus-visible:ring-3 focus-visible:ring-line-focus/halo disabled:cursor-not-allowed disabled:opacity-disabled aria-invalid:border-status-danger-border aria-invalid:ring-status-danger-fg/halo";

/**
 * The height, corner, text inset and text of a one-line field by size: select and combobox triggers.
 */
export declare const fieldSizes: { readonly sm: "h-control-sm rounded-control px-control-padding-sm text-copy-13"; readonly default: "h-control-height rounded-control px-control-padding text-body"; readonly lg: "h-control-lg rounded-control-lg px-control-padding-lg text-copy-16"; };

/**
 * A field's size.
 */
export declare const FieldSize: any;

/**
 * The text of a second line: 13px, and 14px inside the mobile layer.
 */
export declare const secondaryText: "text-[length:var(--am-typography-secondary-font-size)] leading-(--am-typography-secondary-line-height)";

/**
 * The ground of whatever floats above the page. In some themes the ground under the pointer is the very colour of an
 * overlay, so everything inside one takes the stronger ground instead.
 */
export declare const overlayGround: "bg-surface-overlay [--am-color-surface-hover:var(--am-color-surface-active)]";

/**
 * A floating panel: menus, popovers, select lists. The shadow carries its ring.
 */
export declare const floatingPanel: "rounded-overlay bg-surface-overlay [--am-color-surface-hover:var(--am-color-surface-active)] text-text-primary shadow-menu";

/**
 * Open and close motion of a floating panel.
 */
export declare const floatingMotion: "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";

/**
 * One row of a menu or list, without a disabled look: for rows that mark their own disabled state.
 */
export declare const menuRowBase: "relative flex min-h-control-height cursor-default items-center gap-row-gap rounded-control px-inset text-copy-14 text-text-primary outline-hidden select-none focus:bg-surface-hover data-[highlighted]:bg-surface-hover [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon [&_svg:not([class*='text-'])]:text-text-secondary";

/**
 * One row of a menu or list; a row with the `data-disabled` attribute is dimmed and takes no pointer.
 */
export declare const menuRow: "relative flex min-h-control-height cursor-default items-center gap-row-gap rounded-control px-inset text-copy-14 text-text-primary outline-hidden select-none focus:bg-surface-hover data-[highlighted]:bg-surface-hover [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon [&_svg:not([class*='text-'])]:text-text-secondary data-[disabled]:pointer-events-none data-[disabled]:opacity-disabled";

/**
 * The scrim behind a modal window.
 */
export declare const scrim: "fixed inset-0 z-50 bg-surface-scrim data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0";

/**
 * A modal window's frame.
 */
export declare const modalFrame: "fixed inset-x-padding-x inset-y-0 z-50 m-auto grid h-fit max-w-dialog-width gap-section-gap overflow-hidden rounded-overlay bg-surface-overlay [--am-color-surface-hover:var(--am-color-surface-active)] p-card-padding text-text-primary shadow-modal duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";

/**
 * A modal window's action bar: a sunken strip along its bottom edge.
 */
export declare const modalFooter: "-mx-card-padding -mb-card-padding flex flex-col-reverse gap-row-gap border-t border-line-subtle bg-surface-sunken px-card-padding py-panel-padding sm:flex-row sm:justify-end";

/**
 * The name of a place of the bottom navigation that is not shown.
 */
export declare const navLabel: "[font-family:var(--am-look-bottom-nav-label-font-family,inherit)] [font-size:var(--am-look-bottom-nav-label-font-size,var(--am-typography-label-12-font-size))] [font-weight:var(--am-look-bottom-nav-label-font-weight,var(--am-typography-label-12-font-weight))] [line-height:var(--am-look-bottom-nav-label-line-height,var(--am-typography-label-12-line-height))] [letter-spacing:var(--am-look-bottom-nav-label-letter-spacing,var(--am-typography-label-12-letter-spacing))]";

/**
 * The name of the place shown.
 */
export declare const navLabelOn: "aria-[current=page]:[font-family:var(--am-look-bottom-nav-label-on-font-family,inherit)] aria-[current=page]:[font-size:var(--am-look-bottom-nav-label-on-font-size,var(--am-typography-label-12-strong-font-size))] aria-[current=page]:[font-weight:var(--am-look-bottom-nav-label-on-font-weight,var(--am-typography-label-12-strong-font-weight))] aria-[current=page]:[line-height:var(--am-look-bottom-nav-label-on-line-height,var(--am-typography-label-12-strong-line-height))] aria-[current=page]:[letter-spacing:var(--am-look-bottom-nav-label-on-letter-spacing,var(--am-typography-label-12-strong-letter-spacing))]";

/**
 * The line both names of a place stand in, as high as the higher of them, so every icon stands at one height.
 */
export declare const navLine: "min-h-(--line) [--line:max(calc(var(--am-look-bottom-nav-label-font-size,var(--am-typography-label-12-font-size))*var(--am-look-bottom-nav-label-line-height,var(--am-typography-label-12-line-height))),calc(var(--am-look-bottom-nav-label-on-font-size,var(--am-typography-label-12-strong-font-size))*var(--am-look-bottom-nav-label-on-line-height,var(--am-typography-label-12-strong-line-height))))]";

/**
 * The words of a part of a choice.
 */
export declare const segmentedLabel: "[font-family:var(--am-look-segmented-label-font-family,inherit)] [font-size:var(--am-look-segmented-label-font-size,var(--am-typography-label-13-font-size))] [font-weight:var(--am-look-segmented-label-font-weight,var(--am-typography-label-13-font-weight))] [line-height:var(--am-look-segmented-label-line-height,var(--am-typography-label-13-line-height))] [letter-spacing:var(--am-look-segmented-label-letter-spacing,var(--am-typography-label-13-letter-spacing))]";

/**
 * The words of a tab along a line that is not chosen.
 */
export declare const tabLabel: "group-data-[variant=line]/tabs-list:[font-family:var(--am-look-tabs-label-font-family,inherit)] group-data-[variant=line]/tabs-list:[font-size:var(--am-look-tabs-label-font-size,var(--am-typography-copy-14-font-size))] group-data-[variant=line]/tabs-list:[font-weight:var(--am-look-tabs-label-font-weight,var(--am-typography-copy-14-font-weight))] group-data-[variant=line]/tabs-list:[line-height:var(--am-look-tabs-label-line-height,var(--am-typography-copy-14-line-height))] group-data-[variant=line]/tabs-list:[letter-spacing:var(--am-look-tabs-label-letter-spacing,var(--am-typography-copy-14-letter-spacing))]";

/**
 * The words of the chosen tab along a line.
 */
export declare const tabLabelOn: "group-data-[variant=line]/tabs-list:data-[state=active]:[font-family:var(--am-look-tabs-label-on-font-family,inherit)] group-data-[variant=line]/tabs-list:data-[state=active]:[font-size:var(--am-look-tabs-label-on-font-size,var(--am-typography-copy-14-font-size))] group-data-[variant=line]/tabs-list:data-[state=active]:[font-weight:var(--am-look-tabs-label-on-font-weight,var(--am-typography-copy-14-font-weight))] group-data-[variant=line]/tabs-list:data-[state=active]:[line-height:var(--am-look-tabs-label-on-line-height,var(--am-typography-copy-14-line-height))] group-data-[variant=line]/tabs-list:data-[state=active]:[letter-spacing:var(--am-look-tabs-label-on-letter-spacing,var(--am-typography-copy-14-letter-spacing))]";

/**
 * The main line of a row.
 */
export declare const rowTitle: "[font-family:var(--am-look-list-row-title-font-family,inherit)] [font-size:var(--am-look-list-row-title-font-size,var(--am-typography-body-font-size))] [font-weight:var(--am-look-list-row-title-font-weight,var(--am-typography-body-font-weight))] [line-height:var(--am-look-list-row-title-line-height,var(--am-typography-body-line-height))] [letter-spacing:var(--am-look-list-row-title-letter-spacing,var(--am-typography-body-letter-spacing))]";

/**
 * The title in the bar of a screen.
 */
export declare const screenTitle: "[font-family:var(--am-look-screen-header-title-font-family,inherit)] [font-size:var(--am-look-screen-header-title-font-size,var(--am-typography-heading-16-font-size))] [font-weight:var(--am-look-screen-header-title-font-weight,var(--am-typography-heading-16-font-weight))] [line-height:var(--am-look-screen-header-title-line-height,var(--am-typography-heading-16-line-height))] [letter-spacing:var(--am-look-screen-header-title-letter-spacing,var(--am-typography-heading-16-letter-spacing))]";

/**
 * The words of a button in its usual size, without their weight: a quiet button has its own.
 */
export declare const buttonLabel: "[font-family:var(--am-look-button-label-font-family,inherit)] [font-size:var(--am-look-button-label-font-size,var(--am-typography-button-13-font-size))] [line-height:var(--am-look-button-label-line-height,var(--am-typography-button-13-line-height))] [letter-spacing:var(--am-look-button-label-letter-spacing,var(--am-typography-button-13-letter-spacing))]";

/**
 * The weight of those words.
 */
export declare const buttonWeight: "[font-weight:var(--am-look-button-label-font-weight,var(--am-typography-button-13-font-weight))]";

/**
 * The words of a button that reads as a link.
 */
export declare const buttonLink: "[font-family:var(--am-look-button-link-label-font-family,inherit)] [font-size:var(--am-look-button-link-label-font-size,var(--am-typography-button-13-font-size))] [line-height:var(--am-look-button-link-label-line-height,var(--am-typography-button-13-line-height))] [letter-spacing:var(--am-look-button-link-label-letter-spacing,var(--am-typography-button-13-letter-spacing))] [font-weight:var(--am-look-button-link-label-font-weight,var(--am-typography-button-13-font-weight))]";

/**
 * What is missing from an empty place.
 */
export declare const emptyTitle: "[font-family:var(--am-look-empty-state-title-font-family,inherit)] [font-size:var(--am-look-empty-state-title-font-size,var(--am-typography-heading-16-font-size))] [line-height:var(--am-look-empty-state-title-line-height,var(--am-typography-heading-16-line-height))] [letter-spacing:var(--am-look-empty-state-title-letter-spacing,var(--am-typography-heading-16-letter-spacing))] [font-weight:var(--am-look-empty-state-title-font-weight,var(--am-typography-heading-16-font-weight))]";

/**
 * What to do about it.
 */
export declare const emptyHint: "[font-family:var(--am-look-empty-state-hint-font-family,inherit)] [font-size:var(--am-look-empty-state-hint-font-size,var(--am-typography-copy-14-font-size))] [line-height:var(--am-look-empty-state-hint-line-height,var(--am-typography-copy-14-line-height))] [letter-spacing:var(--am-look-empty-state-hint-letter-spacing,var(--am-typography-copy-14-letter-spacing))] [font-weight:var(--am-look-empty-state-hint-font-weight,var(--am-typography-copy-14-font-weight))]";

/**
 * The title in the bar of a screen with a way back.
 */
export declare const innerTitle: "[font-family:var(--am-look-screen-header-title-inner-font-family,var(--am-look-screen-header-title-font-family,inherit))] [font-size:var(--am-look-screen-header-title-inner-font-size,var(--am-look-screen-header-title-font-size,var(--am-typography-heading-16-font-size)))] [font-weight:var(--am-look-screen-header-title-inner-font-weight,var(--am-look-screen-header-title-font-weight,var(--am-typography-heading-16-font-weight)))] [line-height:var(--am-look-screen-header-title-inner-line-height,var(--am-look-screen-header-title-line-height,var(--am-typography-heading-16-line-height)))] [letter-spacing:var(--am-look-screen-header-title-inner-letter-spacing,var(--am-look-screen-header-title-letter-spacing,var(--am-typography-heading-16-letter-spacing)))]";

/**
 * The lines of a row around its main one.
 */
export declare const rowDetail: "[font-family:var(--am-look-list-row-detail-font-family,inherit)] [font-size:var(--am-look-list-row-detail-font-size,var(--am-typography-copy-14-font-size))] [line-height:var(--am-look-list-row-detail-line-height,var(--am-typography-copy-14-line-height))] [letter-spacing:var(--am-look-list-row-detail-letter-spacing,var(--am-typography-copy-14-letter-spacing))] [font-weight:var(--am-look-list-row-detail-font-weight,var(--am-typography-copy-14-font-weight))]";

/**
 * The title over a list.
 */
export declare const sectionTitle: "[font-family:var(--am-look-list-section-title-font-family,inherit)] [font-size:var(--am-look-list-section-title-font-size,var(--am-typography-label-14-strong-font-size))] [line-height:var(--am-look-list-section-title-line-height,var(--am-typography-label-14-strong-line-height))] [letter-spacing:var(--am-look-list-section-title-letter-spacing,var(--am-typography-label-14-strong-letter-spacing))] [font-weight:var(--am-look-list-section-title-font-weight,var(--am-typography-label-14-strong-font-weight))]";

/**
 * The title of a sheet.
 */
export declare const sheetTitle: "[font-family:var(--am-look-bottom-sheet-title-font-family,inherit)] [font-size:var(--am-look-bottom-sheet-title-font-size,var(--am-typography-heading-20-font-size))] [line-height:var(--am-look-bottom-sheet-title-line-height,var(--am-typography-heading-20-line-height))] [letter-spacing:var(--am-look-bottom-sheet-title-letter-spacing,var(--am-typography-heading-20-letter-spacing))] [font-weight:var(--am-look-bottom-sheet-title-font-weight,var(--am-typography-heading-20-font-weight))]";

/**
 * The words under the title of a sheet.
 */
export declare const sheetDescription: "[font-family:var(--am-look-bottom-sheet-description-font-family,inherit)] [font-size:var(--am-look-bottom-sheet-description-font-size,var(--am-typography-body-font-size))] [line-height:var(--am-look-bottom-sheet-description-line-height,var(--am-typography-body-line-height))] [letter-spacing:var(--am-look-bottom-sheet-description-letter-spacing,var(--am-typography-body-letter-spacing))] [font-weight:var(--am-look-bottom-sheet-description-font-weight,var(--am-typography-body-font-weight))]";

/**
 * What is written in a field.
 */
export declare const inputText: "[font-family:var(--am-look-input-label-font-family,inherit)] [font-size:var(--am-look-input-label-font-size,var(--am-typography-body-font-size))] [line-height:var(--am-look-input-label-line-height,var(--am-typography-body-line-height))] [letter-spacing:var(--am-look-input-label-letter-spacing,var(--am-typography-body-letter-spacing))] [font-weight:var(--am-look-input-label-font-weight,var(--am-typography-body-font-weight))]";

/**
 * The words shown while nothing is written.
 */
export declare const inputPlaceholder: "placeholder:text-(color:--am-look-input-text-placeholder,var(--am-color-text-tertiary)) placeholder:[font-family:var(--am-look-input-placeholder-font-family,inherit)] placeholder:[font-size:var(--am-look-input-placeholder-font-size,var(--am-typography-body-font-size))] placeholder:[line-height:var(--am-look-input-placeholder-line-height,var(--am-typography-body-line-height))] placeholder:[letter-spacing:var(--am-look-input-placeholder-letter-spacing,var(--am-typography-body-letter-spacing))] placeholder:[font-weight:var(--am-look-input-placeholder-font-weight,var(--am-typography-body-font-weight))]";

/**
 * The label over a field.
 */
export declare const fieldLabel: "text-label-13 [font-family:var(--am-look-field-label-font-family,inherit)] [font-size:var(--am-look-field-label-font-size,var(--am-typography-label-13-font-size))] [line-height:var(--am-look-field-label-line-height,var(--am-typography-label-13-line-height))] [letter-spacing:var(--am-look-field-label-letter-spacing,var(--am-typography-label-13-letter-spacing))] [font-weight:var(--am-look-field-label-font-weight,var(--am-typography-label-13-font-weight))]";

/**
 * The words under a field.
 */
export declare const fieldNote: "[font-family:var(--am-look-field-note-font-family,inherit)] [font-size:var(--am-look-field-note-font-size,var(--am-typography-copy-13-font-size))] [line-height:var(--am-look-field-note-line-height,var(--am-typography-copy-13-line-height))] [letter-spacing:var(--am-look-field-note-letter-spacing,var(--am-typography-copy-13-letter-spacing))] [font-weight:var(--am-look-field-note-font-weight,var(--am-typography-copy-13-font-weight))]";

// swatch-picker

/**
 * One colour to pick.
 */
export declare const Swatch: any;

/**
 * One colour of a few, each a round dot, with a ring around the picked one.
 */
export interface SwatchPickerProps {
  /**
   * What the colour is for, for assistive technology.
   */
  label: string;
  swatches: readonly Swatch[];
  value: string;
  onValueChange: (value: string) => void;
  /**
   * @default false
   */
  disabled?: boolean;
  /**
   * Draws a check on the picked one.
   * @default false
   */
  check?: boolean;
  /**
   * Spreads the dots evenly over the width, in one row.
   * @default false
   */
  fill?: boolean;
  className?: string;
}
export declare function SwatchPicker(props: SwatchPickerProps): React.JSX.Element;

// switch

/**
 * An on and off toggle. On a phone it is larger, its handle grows when on and under the finger, and it sits at the end
 * of a row that turns with it (`SwitchRow`).
 */
export interface SwitchProps extends React.ComponentPropsWithRef<"button"> {
  checked?: boolean;
  defaultChecked?: boolean;
  required?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  asChild?: boolean;
}
export declare function Switch(props: SwitchProps): React.JSX.Element;

// tabs

/**
 * A set of panels, one shown at a time.
 */
export interface TabsProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * The value for the selected tab, if controlled
   */
  value?: string;
  /**
   * The value of the tab to select by default, if uncontrolled
   */
  defaultValue?: string;
  /**
   * A function called when a new tab is selected
   */
  onValueChange?: (value: string) => void;
  /**
   * The orientation the tabs are layed out.
   * Mainly so arrow navigation is done accordingly (left & right vs. up & down)
   */
  orientation?: Orientation;
  /**
   * The direction of navigation between toolbar items.
   */
  dir?: Direction;
  /**
   * Whether a tab is activated automatically or manually.
   */
  activationMode?: ActivationMode;
  asChild?: boolean;
}
export declare function Tabs(props: TabsProps): React.JSX.Element;

/**
 * The row of tabs: `line` underlines the chosen tab along a hairline (page sections), `segmented` raises it inside a
 * sunken track (a view switch in a toolbar). On a phone the tabs share the width, and a line of more than fit
 * scrolls sideways. There `hug` keeps each tab as wide as its words, from the left, and `inset` the line under the
 * chosen one.
 */
export interface TabsListProps extends React.ComponentPropsWithRef<"div"> {
  loop?: boolean;
  asChild?: boolean;
  /**
   * @default "line"
   */
  variant?: "line" | "segmented";
  /**
   * On a phone, each tab is as wide as its words, from the left of the row.
   * @default false
   */
  hug?: boolean;
  /**
   * On a phone, the line under the chosen tab is as wide as its words and not as the tab.
   * @default false
   */
  inset?: boolean;
}
export declare function TabsList(props: TabsListProps): React.JSX.Element;

/**
 * One tab.
 */
export interface TabsTriggerProps extends React.ComponentPropsWithRef<"button"> {
  value: string;
  asChild?: boolean;
}
export declare function TabsTrigger(props: TabsTriggerProps): React.JSX.Element;

/**
 * The panel of one tab.
 */
export interface TabsContentProps extends React.ComponentPropsWithRef<"div"> {
  value: string;
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  asChild?: boolean;
}
export declare function TabsContent(props: TabsContentProps): React.JSX.Element;

/**
 * The panels under the tabs `values`, in the same order, side by side: they slide to the one of `value`. `TabsContent` shows
 * one at a time without a movement.
 */
export interface TabPanelsProps {
  value: string;
  values: readonly string[];
  children: React.ReactNode;
  className?: string;
}
export declare function TabPanels(props: TabPanelsProps): React.JSX.Element;

// terminal-output

/**
 * Splits text with SGR escape sequences into styled runs; every other escape sequence is dropped.
 */
export declare const parseAnsi: (text: string) => { text: string; style: Style; }[];

/**
 * What a command printed, in the code face on the sunken ground, with its ANSI colours drawn from the theme's
 * terminal palette. `label` names the block for assistive technology.
 */
export interface TerminalOutputProps {
  text: string;
  label: string;
  className?: string;
}
export declare function TerminalOutput(props: TerminalOutputProps): React.JSX.Element;

/**
 * The sixteen colours of the theme's terminal palette as swatches, named for reference pages.
 */
export interface TerminalPaletteProps {
  className?: string;
}
export declare function TerminalPalette(props: TerminalPaletteProps): React.JSX.Element;

// textarea

/**
 * A multi-line text field that grows with its content up to its max height.
 */
export interface TextareaProps extends React.ComponentPropsWithRef<"textarea"> {}
export declare function Textarea(props: TextareaProps): React.JSX.Element;

// tool-call

/**
 * One tool the assistant used, as a row that opens: the state, the tool's name in the code face, a one-line summary
 * (the path, the query) and how long it took. Opened, it shows its `ToolSection`s.
 */
export interface ToolCallProps {
  name: string;
  status: RunStatus;
  summary?: string;
  duration?: string;
  /**
   * @default false
   */
  defaultOpen?: boolean;
  children?: React.ReactNode;
  className?: string;
}
export declare function ToolCall(props: ToolCallProps): React.JSX.Element;

/**
 * A labelled part of an opened tool call: what went in, what came out.
 */
export interface ToolSectionProps {
  label: string;
  children: React.ReactNode;
}
export declare function ToolSection(props: ToolSectionProps): React.JSX.Element;

// tooltip

/**
 * Shares the open delay among the tooltips below it.
 */
export interface TooltipProviderProps {
  children: React.ReactNode;
  /**
   * The duration from when the pointer enters the trigger until the tooltip gets opened.
   * @default 0
   */
  delayDuration?: number;
  /**
   * How much time a user has to enter another trigger without incurring a delay again.
   */
  skipDelayDuration?: number;
  /**
   * When `true`, trying to hover the content will result in the tooltip closing as the pointer leaves the trigger.
   */
  disableHoverableContent?: boolean;
}
export declare function TooltipProvider(props: TooltipProviderProps): React.JSX.Element;

/**
 * A hint shown on hover or focus.
 */
export interface TooltipProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * The duration from when the pointer enters the trigger until the tooltip gets opened. This will
   * override the prop with the same name passed to Provider.
   */
  delayDuration?: number;
  /**
   * When `true`, trying to hover the content will result in the tooltip closing as the pointer leaves the trigger.
   */
  disableHoverableContent?: boolean;
}
export declare function Tooltip(props: TooltipProps): React.JSX.Element;

/**
 * The element the hint describes.
 */
export interface TooltipTriggerProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function TooltipTrigger(props: TooltipTriggerProps): React.JSX.Element;

/**
 * The hint's bubble.
 */
export interface TooltipContentProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  /**
   * A more descriptive label for accessibility purpose
   */
  aria-label?: string;
  /**
   * Event handler called when the escape key is down.
   * Can be prevented.
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * Event handler called when the a `pointerdown` event happens outside of the `Tooltip`.
   * Can be prevented.
   */
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  asChild?: boolean;
  side?: "left" | "right" | "top" | "bottom";
  /**
   * @default 6
   */
  sideOffset?: number;
  align?: "center" | "start" | "end";
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"left" | "right" | "top" | "bottom", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
}
export declare function TooltipContent(props: TooltipContentProps): React.JSX.Element;

/**
 * The name of a control that shows only its icon, and the `keys` that do the same, held together.
 */
export interface HintProps {
  name: ReactNode;
  /**
   * @default []
   */
  keys?: readonly string[];
  side?: "left" | "right" | "top" | "bottom";
  /**
   * How far from the control it stands, in pixels, such as clear of the bar the control is in.
   */
  offset?: number;
  /**
   * Keeps it in sight, as in a picture of it.
   */
  open?: boolean;
  /**
   * The one control it is about.
   */
  children: React.ReactNode;
}
export declare function Hint(props: HintProps): React.JSX.Element;

// unit-map

/**
 * How far one unit of a work (a chapter, a page) has come.
 */
export declare const UnitState: any;

/**
 * One unit on the map; `flagged` puts a warning dot on it.
 */
export declare const MapUnit: any;

/**
 * One stretch of a work: its name and a line about it, a square for each unit, and how far it is at the end.
 */
export interface UnitMapRowProps {
  title: ReactNode;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  units: readonly MapUnit[];
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function UnitMapRow(props: UnitMapRowProps): React.JSX.Element;

/**
 * What the squares of a map mean, in one line.
 */
export interface UnitMapLegendProps {
  items: readonly { readonly state: UnitState; readonly label: string; }[];
}
export declare function UnitMapLegend(props: UnitMapLegendProps): React.JSX.Element;

// work-cover

/**
 * The cover of a work, drawn from its title until it has a picture of its own. Decorative: the title stands beside it.
 */
export interface WorkCoverProps {
  title: string;
}
export declare function WorkCover(props: WorkCoverProps): React.JSX.Element;

// alert-dialog

/**
 * A modal question that must be answered before going on.
 */
export interface AlertDialogProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export declare function AlertDialog(props: AlertDialogProps): React.JSX.Element;

/**
 * The question's window, over a scrim.
 */
export interface AlertDialogContentProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
  /**
   * When `true`, a `'pointerdown'` event outside of the layered element will
   * wait for the interaction's click event before dispatching, allowing
   * third-party code to stop propagation of later events and cancel dismissal.
   */
  deferPointerDownOutside?: boolean;
  /**
   * Event handler called when the escape key is down.
   * Can be prevented.
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * Event handler called when the focus moves outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  /**
   * Event handler called when auto-focusing on open.
   * Can be prevented.
   */
  onOpenAutoFocus?: (event: Event) => void;
  /**
   * Event handler called when auto-focusing on close.
   * Can be prevented.
   */
  onCloseAutoFocus?: (event: Event) => void;
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
}
export declare function AlertDialogContent(props: AlertDialogContentProps): React.JSX.Element;

/**
 * The question's title block.
 */
export interface AlertDialogHeaderProps extends React.ComponentPropsWithRef<"div"> {}
export declare function AlertDialogHeader(props: AlertDialogHeaderProps): React.JSX.Element;

/**
 * The question's answers.
 */
export interface AlertDialogFooterProps extends React.ComponentPropsWithRef<"div"> {}
export declare function AlertDialogFooter(props: AlertDialogFooterProps): React.JSX.Element;

/**
 * The question.
 */
export interface AlertDialogTitleProps extends React.ComponentPropsWithRef<"h2"> {
  asChild?: boolean;
}
export declare function AlertDialogTitle(props: AlertDialogTitleProps): React.JSX.Element;

/**
 * What answering yes does.
 */
export interface AlertDialogDescriptionProps extends React.ComponentPropsWithRef<"p"> {
  asChild?: boolean;
}
export declare function AlertDialogDescription(props: AlertDialogDescriptionProps): React.JSX.Element;

/**
 * The yes answer; `destructive` marks one that loses work.
 */
export interface AlertDialogActionProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
  /**
   * @default false
   */
  destructive?: boolean;
}
export declare function AlertDialogAction(props: AlertDialogActionProps): React.JSX.Element;

/**
 * The no answer.
 */
export interface AlertDialogCancelProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function AlertDialogCancel(props: AlertDialogCancelProps): React.JSX.Element;

// app-shell

/**
 * An app's frame: the sidebar stands on the frame itself, and everything else sits in one floating panel inset from
 * the frame's edges. Regions inside the panel are split by hairlines (`ShellHeader`, `ShellAside`), never by
 * nested panels.
 */
export interface AppShellProps {
  sidebar?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
  className?: string;
}
export declare function AppShell(props: AppShellProps): React.JSX.Element;

/**
 * A page that stands outside a workspace: no sidebar, a header on the frame itself (`header`: a `TopBar`, or a
 * `FlowHeader`) and one floating surface under it.
 */
export interface TopShellProps {
  header: ReactNode;
  children: React.ReactNode;
  className?: string;
}
export declare function TopShell(props: TopShellProps): React.JSX.Element;

/**
 * The header of a `TopShell`: the app's brand at the start, what the app is doing and its settings at the end.
 */
export interface TopBarProps {
  brand: ReactNode;
  children?: React.ReactNode;
}
export declare function TopBar(props: TopBarProps): React.JSX.Element;

/**
 * A column of the panel: a header on top and content under it.
 */
export interface ShellPaneProps extends React.ComponentPropsWithRef<"section"> {}
export declare function ShellPane(props: ShellPaneProps): React.JSX.Element;

/**
 * The panel's header row: a title, then actions on the right.
 */
export interface ShellHeaderProps extends React.ComponentPropsWithRef<"header"> {}
export declare function ShellHeader(props: ShellHeaderProps): React.JSX.Element;

/**
 * A side column inside the panel (sources, details), split from the main column by a hairline.
 */
export interface ShellAsideProps extends React.ComponentPropsWithRef<"aside"> {}
export declare function ShellAside(props: ShellAsideProps): React.JSX.Element;

// breadcrumbs

/**
 * One step of the path: a link, or plain text when it has no `href`; the last one is where you are.
 */
export declare const Crumb: any;

/**
 * Where the open page sits: each level a link, split by chevrons, the last one marked as the current page; a narrow screen shows that one alone.
 */
export interface BreadcrumbsProps {
  items: readonly Crumb[];
  label: string;
  className?: string;
}
export declare function Breadcrumbs(props: BreadcrumbsProps): React.JSX.Element;

// change-summary

/**
 * One file a turn changed, with how many lines it added and removed.
 */
export declare const ChangedFile: any;

/**
 * What a turn of the agent changed, at its end: a title (such as "Edited 2 files, ran 1 command") with the lines added
 * and removed in all, then one row per file with its own counts. With `onOpen` each row is a button that opens the
 * file's diff.
 */
export interface ChangeSummaryProps {
  title: string;
  files: readonly ChangedFile[];
  onOpen?: (path: string) => void;
  className?: string;
}
export declare function ChangeSummary(props: ChangeSummaryProps): React.JSX.Element;

// choicebox

/**
 * A set of large choices of which one is picked; lays its items out in a grid. A phone lists them in a `ChoiceList`.
 */
export interface ChoiceboxProps extends React.ComponentPropsWithRef<"div"> {
  name?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
  dir?: Direction;
  orientation?: Orientation;
  loop?: boolean;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  asChild?: boolean;
}
export declare function Choicebox(props: ChoiceboxProps): React.JSX.Element;

/**
 * One large choice: a title, a line under it, and the round mark on the right.
 */
export interface ChoiceboxItemProps extends React.ComponentPropsWithRef<"button"> {
  value: string;
  asChild?: boolean;
  checked?: boolean;
  required?: boolean;
  title: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function ChoiceboxItem(props: ChoiceboxItemProps): React.JSX.Element;

/**
 * A large choice that is on or off by itself, for a set where several can be picked.
 */
export interface ChoiceboxCheckProps extends React.ComponentPropsWithRef<"button"> {
  defaultChecked?: CheckboxPrimitive.CheckedState;
  asChild?: boolean;
  checked?: CheckboxPrimitive.CheckedState;
  onCheckedChange?: (checked: CheckboxPrimitive.CheckedState) => void;
  required?: boolean;
  title: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
}
export declare function ChoiceboxCheck(props: ChoiceboxCheckProps): React.JSX.Element;

// code-view

/**
 * Registers the syntax theme and the code blocks' languages once, before the first view draws.
 */
export declare const registerCodeViews: () => void;

/**
 * The language a file is highlighted in, from its extension: one of the code blocks' languages, or plain text, so a
 * view never loads a grammar the code blocks do not have.
 */
export declare const languageOfPath: (path: string) => string;

/**
 * The options every view starts from: the syntax theme, the tokens, no header of the library's own.
 */
export declare const viewOptions: { readonly theme: "allied"; readonly unsafeCSS: ":host {\n  --diffs-font-family: var(--am-typography-copy-13-mono-font-family);\n  --diffs-font-size: var(--am-typography-copy-13-mono-font-size);\n  --diffs-line-height: var(--am-typography-copy-13-mono-line-height);\n  --diffs-bg: var(--am-color-surface-ground);\n  --diffs-fg: var(--am-color-syntax-variable);\n  --diffs-bg-context-override: var(--am-color-surface-ground);\n  --diffs-bg-buffer-override: var(--am-color-surface-sunken);\n  --diffs-bg-separator-override: var(--am-color-surface-raised);\n  --diffs-fg-number-override: var(--am-color-diff-line-number);\n  --diffs-bg-addition-override: var(--am-color-diff-add);\n  --diffs-bg-deletion-override: var(--am-color-diff-del);\n  --diffs-bg-addition-emphasis-override: var(--am-color-diff-add-word);\n  --diffs-bg-deletion-emphasis-override: var(--am-color-diff-del-word);\n  --diffs-addition-color-override: var(--am-color-status-success-fg);\n  --diffs-deletion-color-override: var(--am-color-status-danger-fg);\n  --diffs-modified-color-override: var(--am-color-status-info-fg);\n  --diffs-bg-hover-override: var(--am-color-surface-hover);\n  --diffs-bg-selection-override: var(--am-color-surface-selected);\n  --diffs-bg-selection-number-override: var(--am-color-surface-selected);\n  --diffs-selection-number-fg: var(--am-color-text-primary);\n  --diffs-header-font-family: var(--am-typography-label-13-font-family);\n}"; readonly disableFileHeader: true; readonly overflow: "scroll"; };

// combobox

/**
 * One choice of a combobox or a multi-select.
 */
export declare const ComboboxOption: any;

/**
 * A field that opens a filtered list and picks one option. The closed field shows the picked option, or
 * `placeholder`; a clear button (`clearLabel`) empties it.
 */
export interface ComboboxProps {
  options: readonly ComboboxOption[];
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
  placeholder: string;
  searchPlaceholder: string;
  emptyLabel: string;
  clearLabel: string;
  /**
   * @default false
   */
  disabled?: boolean;
  /**
   * @default "default"
   */
  size?: "default" | "sm" | "lg";
  className?: string;
}
export declare function Combobox(props: ComboboxProps): React.JSX.Element;

/**
 * A field that picks several options: each picked one shows as a chip with a remove button (`removeLabel` names it,
 * `{label}` standing for the option), and the list stays open while you pick.
 */
export interface MultiSelectProps {
  options: readonly ComboboxOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  placeholder: string;
  searchPlaceholder: string;
  emptyLabel: string;
  removeLabel: string;
  /**
   * @default false
   */
  disabled?: boolean;
  className?: string;
}
export declare function MultiSelect(props: MultiSelectProps): React.JSX.Element;

// command-dialog

/**
 * A command list in a modal window near the top, as the command palette uses it. Escape or the scrim closes it, which
 * its `CommandFooter` says; `closeLabel` names the close button only assistive technology finds.
 */
export interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  closeLabel: string;
  children: React.ReactNode;
}
export declare function CommandDialog(props: CommandDialogProps): React.JSX.Element;

// command

/**
 * A filterable list of actions driven by the keyboard.
 */
export interface CommandProps extends React.ComponentPropsWithRef<"div"> {
  children?: React.ReactNode;
  /**
   * Optional default item value when it is initially rendered.
   */
  defaultValue?: string | (readonly string[] & string);
  asChild?: boolean;
  /**
   * Accessible label for this command menu. Not shown visibly.
   */
  label?: string;
  /**
   * Optionally set to `false` to turn off the automatic filtering and sorting.
   * If `false`, you must conditionally render valid items based on the search query yourself.
   */
  shouldFilter?: boolean;
  /**
   * Custom filter function for whether each command menu item should matches the given search query.
   * It should return a number between 0 and 1, with 1 being the best match and 0 being hidden entirely.
   * By default, uses the `command-score` library.
   */
  filter?: CommandFilter;
  /**
   * Optional controlled state of the selected command menu item.
   */
  value?: string;
  /**
   * Event handler called when the selected item of the menu changes.
   */
  onValueChange?: (value: string) => void;
  /**
   * Optionally set to `true` to turn on looping around when using the arrow keys.
   */
  loop?: boolean;
  /**
   * Optionally set to `true` to disable selection via pointer events.
   */
  disablePointerSelection?: boolean;
  /**
   * Set to `false` to disable ctrl+n/j/p/k shortcuts. Defaults to `true`.
   */
  vimBindings?: boolean;
}
export declare function Command(props: CommandProps): React.JSX.Element;

/**
 * The filter field.
 */
export interface CommandInputProps extends React.ComponentPropsWithRef<"input"> {
  asChild?: boolean;
  /**
   * Optional controlled state for the value of the search input.
   */
  value?: string;
  /**
   * Event handler called when the search value changes.
   */
  onValueChange?: (search: string) => void;
}
export declare function CommandInput(props: CommandInputProps): React.JSX.Element;

/**
 * The scrolling list under the field.
 */
export interface CommandListProps extends React.ComponentPropsWithRef<"div"> {
  children?: React.ReactNode;
  asChild?: boolean;
  /**
   * Accessible label for this List of suggestions. Not shown visibly.
   */
  label?: string;
}
export declare function CommandList(props: CommandListProps): React.JSX.Element;

/**
 * What the list shows when nothing matches.
 */
export interface CommandEmptyProps extends React.ComponentPropsWithRef<"div"> {
  children?: React.ReactNode;
  asChild?: boolean;
}
export declare function CommandEmpty(props: CommandEmptyProps): React.JSX.Element;

/**
 * A titled group of actions.
 */
export interface CommandGroupProps extends React.ComponentPropsWithRef<"div"> {
  children?: React.ReactNode;
  asChild?: boolean;
  /**
   * Optional heading to render for this group.
   */
  heading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * If no heading is provided, you must provide a value that is unique for this group.
   */
  value?: string;
  /**
   * Whether this group is forcibly rendered regardless of filtering.
   */
  forceMount?: boolean;
}
export declare function CommandGroup(props: CommandGroupProps): React.JSX.Element;

/**
 * One action.
 */
export interface CommandItemProps extends React.ComponentPropsWithRef<"div"> {
  children?: React.ReactNode;
  asChild?: boolean;
  /**
   * Whether this item is currently disabled.
   */
  disabled?: boolean;
  /**
   * Event handler for when this item is selected, either via click or keyboard selection.
   */
  onSelect?: (value: string) => void;
  /**
   * A unique value for this item.
   * If no value is provided, it will be inferred from `children` or the rendered `textContent`. If your `textContent` changes between renders, you _must_ provide a stable, unique `value`.
   */
  value?: string;
  /**
   * Optional keywords to match against when filtering.
   */
  keywords?: string[];
  /**
   * Whether this item is forcibly rendered regardless of filtering.
   */
  forceMount?: boolean;
}
export declare function CommandItem(props: CommandItemProps): React.JSX.Element;

/**
 * A key hint at the end of an action.
 */
export interface CommandShortcutProps extends React.ComponentPropsWithRef<"span"> {}
export declare function CommandShortcut(props: CommandShortcutProps): React.JSX.Element;

/**
 * The strip under the list that says which keys do what: a `CommandHint` for each.
 */
export interface CommandFooterProps extends React.ComponentPropsWithRef<"div"> {}
export declare function CommandFooter(props: CommandFooterProps): React.JSX.Element;

/**
 * One hint of a `CommandFooter`: its keys, then what they do.
 */
export interface CommandHintProps extends React.ComponentPropsWithRef<"span"> {
  keys: readonly ReactNode[];
}
export declare function CommandHint(props: CommandHintProps): React.JSX.Element;

// dialog

/**
 * A modal window.
 */
export interface DialogProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}
export declare function Dialog(props: DialogProps): React.JSX.Element;

/**
 * What opens the dialog.
 */
export interface DialogTriggerProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function DialogTrigger(props: DialogTriggerProps): React.JSX.Element;

/**
 * Renders the dialog at the end of the document.
 */
export interface DialogPortalProps {
  children?: React.ReactNode;
  /**
   * Specify a container element to portal the content into.
   */
  container?: Element | DocumentFragment;
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
}
export declare function DialogPortal(props: DialogPortalProps): React.JSX.Element;

/**
 * What closes the dialog.
 */
export interface DialogCloseProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function DialogClose(props: DialogCloseProps): React.JSX.Element;

/**
 * The scrim behind the dialog.
 */
export interface DialogOverlayProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  asChild?: boolean;
}
export declare function DialogOverlay(props: DialogOverlayProps): React.JSX.Element;

/**
 * The dialog's window; `closeLabel` names its close button for assistive technology, and `closeHidden` keeps that
 * button from sight where a key or the scrim closes it. On touch screens it takes the focus itself instead of its first
 * field.
 */
export interface DialogContentProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  asChild?: boolean;
  /**
   * When `true`, a `'pointerdown'` event outside of the layered element will
   * wait for the interaction's click event before dispatching, allowing
   * third-party code to stop propagation of later events and cancel dismissal.
   */
  deferPointerDownOutside?: boolean;
  /**
   * Event handler called when the escape key is down.
   * Can be prevented.
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  /**
   * Event handler called when the focus moves outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  /**
   * Event handler called when an interaction happens outside the `DismissableLayer`.
   * Specifically, when a `pointerdown` event happens outside or focus moves outside of it.
   * Can be prevented.
   */
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;
  /**
   * Event handler called when auto-focusing on open.
   * Can be prevented.
   */
  onOpenAutoFocus?: (event: Event) => void;
  /**
   * Event handler called when auto-focusing on close.
   * Can be prevented.
   */
  onCloseAutoFocus?: (event: Event) => void;
  closeLabel: string;
  /**
   * @default false
   */
  closeHidden?: boolean;
}
export declare function DialogContent(props: DialogContentProps): React.JSX.Element;

/**
 * The dialog's title block.
 */
export interface DialogHeaderProps extends React.ComponentPropsWithRef<"div"> {}
export declare function DialogHeader(props: DialogHeaderProps): React.JSX.Element;

/**
 * The dialog's action row.
 */
export interface DialogFooterProps extends React.ComponentPropsWithRef<"div"> {}
export declare function DialogFooter(props: DialogFooterProps): React.JSX.Element;

/**
 * The dialog's title.
 */
export interface DialogTitleProps extends React.ComponentPropsWithRef<"h2"> {
  asChild?: boolean;
}
export declare function DialogTitle(props: DialogTitleProps): React.JSX.Element;

/**
 * A line under the dialog's title.
 */
export interface DialogDescriptionProps extends React.ComponentPropsWithRef<"p"> {
  asChild?: boolean;
}
export declare function DialogDescription(props: DialogDescriptionProps): React.JSX.Element;

// diff-view

/**
 * How a diff lays out its two versions: one column with removed lines above added ones, or side by side.
 */
export declare const DiffLayout: any;

/**
 * How many lines a change added and removed, in the success and danger colours: "+12 −3".
 */
export interface LineCountsProps {
  added: number;
  removed: number;
  className?: string;
}
export declare function LineCounts(props: LineCountsProps): React.JSX.Element;

/**
 * The change to one file: a header with its path (the old path first when it moved) and the count of added and
 * removed lines, then the lines, unified or split, with the changed words marked and unchanged stretches folded
 * into rows that open, or, with `hunkHeaders`, each hunk under its `@@` line as git prints it. Only the lines in sight
 * are drawn; give the view a height. `before` is empty for a new file, `after` for a deleted one.
 */
export interface DiffViewProps {
  path: string;
  previousPath?: string;
  before: string;
  after: string;
  /**
   * @default "unified"
   */
  layout?: DiffLayout;
  /**
   * @default false
   */
  hunkHeaders?: boolean;
  className?: string;
}
export declare function DiffView(props: DiffViewProps): React.JSX.Element;

// dropdown-menu

/**
 * A menu opened from a trigger.
 */
export interface DropdownMenuProps {
  children?: React.ReactNode;
  dir?: Direction;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}
export declare function DropdownMenu(props: DropdownMenuProps): React.JSX.Element;

/**
 * Renders the menu at the end of the document.
 */
export interface DropdownMenuPortalProps {
  children?: React.ReactNode;
  /**
   * Specify a container element to portal the content into.
   */
  container?: Element | DocumentFragment;
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
}
export declare function DropdownMenuPortal(props: DropdownMenuPortalProps): React.JSX.Element;

/**
 * What opens the menu.
 */
export interface DropdownMenuTriggerProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function DropdownMenuTrigger(props: DropdownMenuTriggerProps): React.JSX.Element;

/**
 * The menu's panel.
 */
export interface DropdownMenuContentProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
  /**
   * Whether keyboard navigation should loop around
   */
  loop?: boolean;
  side?: "left" | "right" | "top" | "bottom";
  /**
   * @default 4
   */
  sideOffset?: number;
  align?: "center" | "start" | "end";
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"left" | "right" | "top" | "bottom", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;
  /**
   * Event handler called when auto-focusing on close.
   * Can be prevented.
   */
  onCloseAutoFocus?: (event: Event) => void;
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
}
export declare function DropdownMenuContent(props: DropdownMenuContentProps): React.JSX.Element;

/**
 * A group of related items.
 */
export interface DropdownMenuGroupProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
}
export declare function DropdownMenuGroup(props: DropdownMenuGroupProps): React.JSX.Element;

/**
 * One item; `inset` lines it up with items that carry an indicator.
 */
export interface DropdownMenuItemProps extends React.ComponentPropsWithRef<"div"> {
  disabled?: boolean;
  onSelect?: (event: Event) => void;
  asChild?: boolean;
  textValue?: string;
  inset?: boolean;
  /**
   * @default "default"
   */
  variant?: "default" | "destructive";
}
export declare function DropdownMenuItem(props: DropdownMenuItemProps): React.JSX.Element;

/**
 * An item that toggles on and off.
 */
export interface DropdownMenuCheckboxItemProps extends React.ComponentPropsWithRef<"div"> {
  disabled?: boolean;
  onSelect?: (event: Event) => void;
  asChild?: boolean;
  checked?: CheckedState;
  onCheckedChange?: (checked: boolean) => void;
  textValue?: string;
}
export declare function DropdownMenuCheckboxItem(props: DropdownMenuCheckboxItemProps): React.JSX.Element;

/**
 * A set of items of which one is chosen.
 */
export interface DropdownMenuRadioGroupProps extends React.ComponentPropsWithRef<"div"> {
  value?: string;
  asChild?: boolean;
  onValueChange?: (value: string) => void;
}
export declare function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps): React.JSX.Element;

/**
 * One choice of a radio group.
 */
export interface DropdownMenuRadioItemProps extends React.ComponentPropsWithRef<"div"> {
  disabled?: boolean;
  value: string;
  onSelect?: (event: Event) => void;
  asChild?: boolean;
  textValue?: string;
}
export declare function DropdownMenuRadioItem(props: DropdownMenuRadioItemProps): React.JSX.Element;

/**
 * A heading inside the menu.
 */
export interface DropdownMenuLabelProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
  inset?: boolean;
}
export declare function DropdownMenuLabel(props: DropdownMenuLabelProps): React.JSX.Element;

/**
 * A line between groups.
 */
export interface DropdownMenuSeparatorProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
}
export declare function DropdownMenuSeparator(props: DropdownMenuSeparatorProps): React.JSX.Element;

/**
 * The key shortcut shown at the end of an item.
 */
export interface DropdownMenuShortcutProps extends React.ComponentPropsWithRef<"span"> {}
export declare function DropdownMenuShortcut(props: DropdownMenuShortcutProps): React.JSX.Element;

/**
 * A nested menu.
 */
export interface DropdownMenuSubProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export declare function DropdownMenuSub(props: DropdownMenuSubProps): React.JSX.Element;

/**
 * The item that opens a nested menu.
 */
export interface DropdownMenuSubTriggerProps extends React.ComponentPropsWithRef<"div"> {
  disabled?: boolean;
  asChild?: boolean;
  textValue?: string;
  inset?: boolean;
}
export declare function DropdownMenuSubTrigger(props: DropdownMenuSubTriggerProps): React.JSX.Element;

/**
 * The panel of a nested menu.
 */
export interface DropdownMenuSubContentProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
  /**
   * Whether keyboard navigation should loop around
   */
  loop?: boolean;
  sideOffset?: number;
  /**
   * Controls the direction the subcontent appears from its anchor menu item
   * Default: start
   */
  align?: AlignSubContent;
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"left" | "right" | "top" | "bottom", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
}
export declare function DropdownMenuSubContent(props: DropdownMenuSubContentProps): React.JSX.Element;

// file-tabs

/**
 * One open file: `id` keys it, `path` names it, `changed` marks one that is not as it was opened. `icon` says what kind of
 * file it is, and `note` what goes on with it, in a word or two, such as how far it is made.
 */
export declare const FileTab: any;

/**
 * The open files of a pane as a row of tabs over the view: each shows its file name (the whole path in its title)
 * and a close button when `onClose` is given. The chosen tab sits on the view's ground and is scrolled into sight along
 * the row when it overflows (the row alone scrolls, never the page); arrow keys, Home and End move between tabs.
 * `label` names the row and `closeLabel` each close button, with `{name}` for the file name. `changedLabel` says in words
 * what the dot of a changed file means. `end` stays at the end of the row while the tabs scroll, `crowd` stands
 * before it only while they do not fit, such as a button that lists them all, and `onMenu` tells where a tab was pressed
 * for its menu. With `onOrderChange` a tab is dragged to another place, which chooses it, or the chosen one moved with Alt
 * and an arrow key; it is told the ids in their new order each time the tab passes another.
 */
export interface FileTabsProps {
  tabs: readonly FileTab[];
  active: string | undefined;
  onSelect: (id: string) => void;
  onClose?: (id: string) => void;
  label: string;
  /**
   * @default "Close {name}"
   */
  closeLabel?: string;
  changedLabel?: string;
  end?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  crowd?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  onMenu?: (id: string, at: { readonly x: number; readonly y: number; }) => void;
  onOrderChange?: (ids: readonly string[]) => void;
  className?: string;
}
export declare function FileTabs(props: FileTabsProps): React.JSX.Element;

// file-view

/**
 * A range of lines, both ends counted from 1 and included.
 */
export declare const LineRange: any;

/**
 * A file's path in the code face: its folders quiet and cut first when space runs out, its name in full.
 */
export interface FilePathProps {
  path: string;
  className?: string;
}
export declare function FilePath(props: FilePathProps): React.JSX.Element;

/**
 * The header row of a file or diff view: an icon, the path, then whatever the view adds at the end.
 */
export interface ViewHeaderProps {
  path: ReactNode;
  children?: React.ReactNode;
}
export declare function ViewHeader(props: ViewHeaderProps): React.JSX.Element;

/**
 * A file of the repository to read: a header with its path and a copy button, then its lines, numbered and coloured
 * by the theme's syntax roles. Only the lines in sight are drawn, so a file of thousands of lines stays light; give
 * the view a height (the pane it fills). `line` opens the view at a line (it shows near the top); `selected` marks a
 * range of lines, such as the passage a statement cites; with `onSelect` the reader can pick a range by its line
 * numbers.
 */
export interface FileViewProps {
  path: string;
  contents: string;
  line?: number;
  selected?: LineRange;
  onSelect?: (range: LineRange | undefined) => void;
  copyLabel: string;
  className?: string;
}
export declare function FileView(props: FileViewProps): React.JSX.Element;

// page-layout

/**
 * A page inside the shell's panel: its content, a list to pick from on the left (`list`) and what stands beside the
 * content on the right (`aside`), split by hairlines. Each column scrolls alone; when the panel is narrow the columns
 * stack in that order and the page scrolls as one.
 */
export interface PageLayoutProps {
  list?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * The list's name for assistive technology.
   */
  listLabel?: string;
  aside?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * The side column's name for assistive technology.
   */
  asideLabel?: string;
  /**
   * @default "narrow"
   */
  width?: "wide" | "page" | "full" | "narrow" | "chat" | "reader";
  className?: string;
  children: React.ReactNode;
}
export declare function PageLayout(props: PageLayoutProps): React.JSX.Element;

/**
 * One thing to pick in a page's list column: the one shown is raised. Its single child is the link.
 */
export interface PickItemProps {
  active: boolean;
  children: React.ReactNode;
}
export declare function PickItem(props: PickItemProps): React.JSX.Element;

/**
 * The title over a part of a page's list column.
 */
export interface PickTitleProps {
  children: React.ReactNode;
}
export declare function PickTitle(props: PickTitleProps): React.JSX.Element;

/**
 * One block of a side column: a small capital title, with an action at its end, and what it holds.
 */
export interface AsideSectionProps {
  title: string;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
}
export declare function AsideSection(props: AsideSectionProps): React.JSX.Element;

/**
 * One fact of a side column: its name on the left, its value on the right.
 */
export interface AsideFactProps {
  label: ReactNode;
  children: React.ReactNode;
}
export declare function AsideFact(props: AsideFactProps): React.JSX.Element;

// page

/**
 * A route's content column, centred. `width` is a measure of the tokens: `narrow` for one subject beside a side column,
 * `page` for lists and tables, `wide` for maps, `chat` and `reader` for text.
 */
export interface PageProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * @default "full"
   */
  width?: "wide" | "page" | "full" | "narrow" | "chat" | "reader";
}
export declare function Page(props: PageProps): React.JSX.Element;

/**
 * A page's title and the line under it, with the page's actions (`children`) at the end of the row.
 */
export interface PageHeaderProps {
  title: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * The larger title of a page that opens a whole area (a map, a list of everything).
   * @default false
   */
  large?: boolean;
  children?: React.ReactNode;
}
export declare function PageHeader(props: PageHeaderProps): React.JSX.Element;

// pagination

/**
 * Links to the page before and the page after in a sequence (pages of a domain, steps of a guide). Leave a side out at
 * either end rather than showing it disabled.
 */
export interface PaginationProps {
  previous?: Sibling;
  next?: Sibling;
  previousLabel: string;
  nextLabel: string;
  label: string;
  className?: string;
}
export declare function Pagination(props: PaginationProps): React.JSX.Element;

// popover

/**
 * A panel that floats next to what opened it.
 */
export interface PopoverProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}
export declare function Popover(props: PopoverProps): React.JSX.Element;

/**
 * What opens the popover.
 */
export interface PopoverTriggerProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function PopoverTrigger(props: PopoverTriggerProps): React.JSX.Element;

/**
 * What the popover is placed against, when that is not its trigger.
 */
export interface PopoverAnchorProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
  virtualRef?: React.RefObject<Measurable | null>;
}
export declare function PopoverAnchor(props: PopoverAnchorProps): React.JSX.Element;

/**
 * The floating panel.
 */
export interface PopoverContentProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  asChild?: boolean;
  side?: "left" | "right" | "top" | "bottom";
  /**
   * @default 4
   */
  sideOffset?: number;
  /**
   * @default "center"
   */
  align?: "center" | "start" | "end";
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"left" | "right" | "top" | "bottom", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
  /**
   * When `true`, a `'pointerdown'` event outside of the layered element will
   * wait for the interaction's click event before dispatching, allowing
   * third-party code to stop propagation of later events and cancel dismissal.
   */
  deferPointerDownOutside?: boolean;
  /**
   * Event handler called when the escape key is down.
   * Can be prevented.
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  /**
   * Event handler called when the focus moves outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  /**
   * Event handler called when an interaction happens outside the `DismissableLayer`.
   * Specifically, when a `pointerdown` event happens outside or focus moves outside of it.
   * Can be prevented.
   */
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;
  /**
   * Event handler called when auto-focusing on open.
   * Can be prevented.
   */
  onOpenAutoFocus?: (event: Event) => void;
  /**
   * Event handler called when auto-focusing on close.
   * Can be prevented.
   */
  onCloseAutoFocus?: (event: Event) => void;
}
export declare function PopoverContent(props: PopoverContentProps): React.JSX.Element;

// project-row

/**
 * One project in the list of a machine's projects: its mark, name and badges, its folder, the figures its app gives
 * (`facts`), what state it is in (`status`), when it was opened (`meta`) and what can be done to it (`actions`).
 * With `onOpen` the name opens it, and the whole row is its target. `dimmed` is a project that cannot be opened.
 */
export interface ProjectRowProps {
  name: string;
  path: string;
  mark?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  badges?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default []
   */
  facts?: readonly string[];
  status?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  meta?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  onOpen?: () => void;
  /**
   * @default false
   */
  dimmed?: boolean;
  className?: string;
}
export declare function ProjectRow(props: ProjectRowProps): React.JSX.Element;

/**
 * Projects one under the other, on one ground, split by hairlines.
 */
export interface ProjectListProps {
  /**
   * The list's name for screen readers.
   */
  label: string;
  className?: string;
  children: React.ReactNode;
}
export declare function ProjectList(props: ProjectListProps): React.JSX.Element;

// scroll-area

/**
 * A region with thin, styled scroll bars.
 */
export interface ScrollAreaProps extends React.ComponentPropsWithRef<"div"> {
  type?: ScrollAreaType;
  dir?: Direction;
  scrollHideDelay?: number;
  asChild?: boolean;
}
export declare function ScrollArea(props: ScrollAreaProps): React.JSX.Element;

/**
 * One scroll bar of a `ScrollArea`.
 */
export interface ScrollBarProps extends React.ComponentPropsWithRef<"div"> {
  forceMount?: true;
  /**
   * @default "vertical"
   */
  orientation?: Orientation;
  asChild?: boolean;
}
export declare function ScrollBar(props: ScrollBarProps): React.JSX.Element;

// settings-parts

/**
 * The layer that set a value, beside its control. With `onReset` a button hands the value back to the layer below;
 * `resetLabel` is its text and `resetHint` says to which layer.
 */
export interface SettingsLayerBadgeProps {
  children: React.ReactNode;
  onReset?: () => void;
  /**
   * @default "Reset"
   */
  resetLabel?: string;
  resetHint?: string;
  /**
   * @default false
   */
  disabled?: boolean;
  className?: string;
}
export declare function SettingsLayerBadge(props: SettingsLayerBadgeProps): React.JSX.Element;

/**
 * One layer of the settings: its name, where it is kept, what it is for, and something to know about it.
 */
export declare const SettingsLayer: any;

/**
 * The layers settings are read from, lowest first: a later one wins. The names share a column as wide as the longest
 * of them; in a narrow place each stands above where its layer is kept.
 */
export interface SettingsLayersProps {
  layers: readonly SettingsLayer[];
  className?: string;
}
export declare function SettingsLayers(props: SettingsLayersProps): React.JSX.Element;

/**
 * One setting of a runner: its key, its value, the layer it comes from, and a warning ("needs trust").
 */
export declare const RunnerFact: any;

/**
 * One runner of model steps: its name and kind, the layers that define it, whether it runs (`status`), the model of
 * each alias, its settings, and what can be done to it (`actions`). `children` is what an action came to.
 */
export interface RunnerCardProps {
  name: string;
  kind: string;
  layer?: string;
  status?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default []
   */
  models?: readonly { readonly alias: string; readonly model: string; readonly layer?: string | undefined; }[];
  /**
   * @default []
   */
  facts?: readonly RunnerFact[];
  actions?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children?: React.ReactNode;
  className?: string;
}
export declare function RunnerCard(props: RunnerCardProps): React.JSX.Element;

/**
 * Where one alias of a profile goes.
 */
export declare const ProfileRoute: any;

/**
 * The column titles of a `ProfileTable`; `layer` is read out only.
 */
export declare const ProfileColumns: any;

/**
 * The routes of one profile: each alias with its runner, model, fallbacks and the layer that set it.
 */
export interface ProfileTableProps {
  /**
   * The table's name for screen readers.
   */
  label: string;
  columns: ProfileColumns;
  routes: readonly ProfileRoute[];
  className?: string;
}
export declare function ProfileTable(props: ProfileTableProps): React.JSX.Element;

/**
 * One setting that starts a program, as the files write it: its key, layer, value and file, and what happens while
 * it is skipped.
 */
export interface TrustRowProps {
  setting: string;
  layer: string;
  value: string;
  file: string;
  skipped?: string;
  className?: string;
}
export declare function TrustRow(props: TrustRowProps): React.JSX.Element;

// sheet

/**
 * A panel that slides in from an edge of the screen.
 */
export interface SheetProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}
export declare function Sheet(props: SheetProps): React.JSX.Element;

/**
 * What opens the sheet.
 */
export interface SheetTriggerProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function SheetTrigger(props: SheetTriggerProps): React.JSX.Element;

/**
 * What closes the sheet.
 */
export interface SheetCloseProps extends React.ComponentPropsWithRef<"button"> {
  asChild?: boolean;
}
export declare function SheetClose(props: SheetCloseProps): React.JSX.Element;

/**
 * The sheet's panel; `closeLabel` names its close button for assistive technology.
 */
export interface SheetContentProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
  asChild?: boolean;
  /**
   * When `true`, a `'pointerdown'` event outside of the layered element will
   * wait for the interaction's click event before dispatching, allowing
   * third-party code to stop propagation of later events and cancel dismissal.
   */
  deferPointerDownOutside?: boolean;
  /**
   * Event handler called when the escape key is down.
   * Can be prevented.
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  /**
   * Event handler called when the focus moves outside of the `DismissableLayer`.
   * Can be prevented.
   */
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  /**
   * Event handler called when an interaction happens outside the `DismissableLayer`.
   * Specifically, when a `pointerdown` event happens outside or focus moves outside of it.
   * Can be prevented.
   */
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;
  /**
   * Event handler called when auto-focusing on open.
   * Can be prevented.
   */
  onOpenAutoFocus?: (event: Event) => void;
  /**
   * Event handler called when auto-focusing on close.
   * Can be prevented.
   */
  onCloseAutoFocus?: (event: Event) => void;
  /**
   * @default "right"
   */
  side?: "left" | "right" | "top" | "bottom";
  closeLabel: string;
}
export declare function SheetContent(props: SheetContentProps): React.JSX.Element;

/**
 * The sheet's title block.
 */
export interface SheetHeaderProps extends React.ComponentPropsWithRef<"div"> {}
export declare function SheetHeader(props: SheetHeaderProps): React.JSX.Element;

/**
 * The sheet's action row.
 */
export interface SheetFooterProps extends React.ComponentPropsWithRef<"div"> {}
export declare function SheetFooter(props: SheetFooterProps): React.JSX.Element;

/**
 * The sheet's title.
 */
export interface SheetTitleProps extends React.ComponentPropsWithRef<"h2"> {
  asChild?: boolean;
}
export declare function SheetTitle(props: SheetTitleProps): React.JSX.Element;

/**
 * A line under the sheet's title.
 */
export interface SheetDescriptionProps extends React.ComponentPropsWithRef<"p"> {
  asChild?: boolean;
}
export declare function SheetDescription(props: SheetDescriptionProps): React.JSX.Element;

// sidebar

/**
 * The app's navigation column, standing on the frame beside the floating panel. `rail` collapses it: its items show
 * their icons only, each with its name in a tooltip (which needs a `TooltipProvider`), and its sections lose their titles.
 */
export interface SidebarProps extends React.ComponentPropsWithRef<"nav"> {
  /**
   * @default false
   */
  rail?: boolean;
}
export declare function Sidebar(props: SidebarProps): React.JSX.Element;

/**
 * The sidebar's top row: the app's mark and name, or a workspace switch.
 */
export interface SidebarHeaderProps extends React.ComponentPropsWithRef<"div"> {}
export declare function SidebarHeader(props: SidebarHeaderProps): React.JSX.Element;

/**
 * A titled group of items; `action` sits at the end of the title row.
 */
export interface SidebarSectionProps {
  title?: string;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children: React.ReactNode;
  className?: string;
}
export declare function SidebarSection(props: SidebarSectionProps): React.JSX.Element;

/**
 * One place in the navigation: `active` marks the one shown, `count` says how many things wait there, `trailing` holds a shortcut
 * or a mark. `asChild`
 * renders its single child (a router link, an `<a href>`) with the item's look, the icon, label and trailing inside it.
 * `action` (a menu) takes the end of the row while the item is pointed at or holds the focus. In a rail only the icon
 * and the count show.
 */
export interface SidebarItemProps extends React.ComponentPropsWithRef<"button"> {
  icon?: IconType;
  /**
   * @default false
   */
  active?: boolean;
  count?: number;
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  action?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default false
   */
  asChild?: boolean;
}
export declare function SidebarItem(props: SidebarItemProps): React.JSX.Element;

/**
 * The bottom of the sidebar; its items go in a `SidebarSection`, so each row sits in a list.
 */
export interface SidebarFooterProps extends React.ComponentPropsWithRef<"div"> {}
export declare function SidebarFooter(props: SidebarFooterProps): React.JSX.Element;

// sonner

/**
 * Where toasts appear: `toast.success`, `toast.error`, `toast.warning` and `toast.info` take the ground, the line and a
 * filled mark in the colour of their kind, a plain `toast` the menu material. `position` is any corner or edge, and an `action` shows as a small button; `theme` is the app's colour mode.
 */
export interface ToasterProps {
  id?: string;
  invert?: boolean;
  theme?: "dark" | "light" | "system";
  position?: Position;
  hotkey?: string[];
  richColors?: boolean;
  expand?: boolean;
  duration?: number;
  gap?: number;
  visibleToasts?: number;
  closeButton?: boolean;
  toastOptions?: ToastOptions;
  className?: string;
  style?: CSSProperties;
  offset?: Offset;
  mobileOffset?: Offset;
  dir?: "auto" | "ltr" | "rtl";
  swipeDirections?: SwipeDirection[];
  icons?: ToastIcons;
  customAriaLabel?: string;
  containerAriaLabel?: string;
}
export declare function Toaster(props: ToasterProps): React.JSX.Element;

// table

/**
 * A data table that scrolls sideways on narrow screens.
 */
export interface TableProps extends React.ComponentPropsWithRef<"table"> {
  containerClassName?: string;
}
export declare function Table(props: TableProps): React.JSX.Element;

/**
 * The table's header rows. `sticky` keeps them in view while the rows scroll; give the table a `containerClassName`
 * with a height and `overflow-auto` so the container is what scrolls.
 */
export interface TableHeaderProps extends React.ComponentPropsWithRef<"thead"> {
  /**
   * @default false
   */
  sticky?: boolean;
}
export declare function TableHeader(props: TableHeaderProps): React.JSX.Element;

/**
 * The table's body rows.
 */
export interface TableBodyProps extends React.ComponentPropsWithRef<"tbody"> {}
export declare function TableBody(props: TableBodyProps): React.JSX.Element;

/**
 * A row.
 */
export interface TableRowProps extends React.ComponentPropsWithRef<"tr"> {}
export declare function TableRow(props: TableRowProps): React.JSX.Element;

/**
 * A header cell.
 */
export interface TableHeadProps extends React.ComponentPropsWithRef<"th"> {}
export declare function TableHead(props: TableHeadProps): React.JSX.Element;

/**
 * A cell.
 */
export interface TableCellProps extends React.ComponentPropsWithRef<"td"> {}
export declare function TableCell(props: TableCellProps): React.JSX.Element;

/**
 * A header cell that sorts its column: `direction` is the current order of this column (undefined when another
 * column sorts), and `onSort` asks for the next one.
 */
export interface TableSortHeadProps {
  direction: "ascending" | "descending" | undefined;
  onSort: () => void;
  className?: string;
  children: React.ReactNode;
}
export declare function TableSortHead(props: TableSortHeadProps): React.JSX.Element;

// tree

/**
 * A tree of files or outline headings; each level is indented along a guide line.
 */
export interface TreeProps extends React.ComponentPropsWithRef<"ul"> {}
export declare function Tree(props: TreeProps): React.JSX.Element;

/**
 * One node: with `children` it is a folder that opens and closes, without it a leaf. `mono` sets file names in the
 * code face; `active` marks the one open in the editor; `trailing` holds a count or a change mark.
 */
export interface TreeItemProps {
  label: string;
  icon?: IconType;
  /**
   * @default false
   */
  active?: boolean;
  /**
   * @default false
   */
  mono?: boolean;
  /**
   * @default false
   */
  defaultOpen?: boolean;
  trailing?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  onSelect?: () => void;
  children?: React.ReactNode;
}
export declare function TreeItem(props: TreeItemProps): React.JSX.Element;

// workspace-menu

/**
 * One workspace in the list: its name, where it lives, and a note (when it was opened, a warning).
 */
export declare const WorkspaceEntry: any;

/**
 * A titled part of the list: the pinned ones, the recent ones.
 */
export declare const WorkspaceGroup: any;

/**
 * The list of workspaces the switch opens: a field to find one by name or place (`searchPlaceholder`), groups of rows
 * (pinned, recent), `emptyLabel` when there is none to show, then actions (`children`) at the foot.
 */
export interface WorkspaceMenuProps {
  groups: readonly WorkspaceGroup[];
  searchPlaceholder?: string;
  /**
   * @default "Nothing found"
   */
  emptyLabel?: string;
  children?: React.ReactNode;
  className?: string;
}
export declare function WorkspaceMenu(props: WorkspaceMenuProps): React.JSX.Element;

// workspace-shell

/**
 * The sidebar's top row: the open workspace, its mark, name and one line, which opens the list of workspaces.
 * `children` is the mark.
 */
export interface WorkspaceSwitchProps extends React.ComponentPropsWithRef<"element"> {
  onClick?: MouseEventHandler<HTMLElement>;
  title: ReactNode;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * Where the list of workspaces is; without it the switch is a button that runs `onClick`.
   */
  href?: string;
  /**
   * @default "Switch workspace"
   */
  label?: string;
  children?: React.ReactNode;
  className?: string;
}
export declare function WorkspaceSwitch(props: WorkspaceSwitchProps): React.JSX.Element;

/**
 * The row under the switch: the workspace's main action ("New chat") across the row, with icon actions beside it
 * (`children`: search, a quick note).
 */
export interface SidebarPrimaryProps extends React.ComponentPropsWithRef<"element"> {
  onClick?: MouseEventHandler<HTMLElement>;
  label: string;
  /**
   * Where the action leads; without it the action is a button that runs `onClick`.
   */
  href?: string;
  children?: React.ReactNode;
  className?: string;
}
export declare function SidebarPrimary(props: SidebarPrimaryProps): React.JSX.Element;

/**
 * The card at the foot of the sidebar: what the workspace is doing now. `children` is the indicator.
 */
export interface SidebarStatusProps extends React.ComponentPropsWithRef<"element"> {
  onClick?: MouseEventHandler<HTMLElement>;
  title: ReactNode;
  detail?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * Where the card leads; with `onClick` and no `href` it is a button; with neither, plain text.
   */
  href?: string;
  children?: React.ReactNode;
  className?: string;
}
export declare function SidebarStatus(props: SidebarStatusProps): React.JSX.Element;

/**
 * "Back to …" at the top of a sidebar that leaves the workspace: settings and the other pages of the app.
 */
export interface BackLinkProps extends React.ComponentPropsWithRef<"element"> {
  onClick?: MouseEventHandler<HTMLElement>;
  label: string;
  /**
   * Where back is; without it the link is a button that runs `onClick`.
   */
  href?: string;
  className?: string;
}
export declare function BackLink(props: BackLinkProps): React.JSX.Element;

/**
 * One setting: its name and one line on the left, its control (`children`) on the right.
 */
export interface SettingsRowProps {
  label: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children?: React.ReactNode;
  className?: string;
}
export declare function SettingsRow(props: SettingsRowProps): React.JSX.Element;

/**
 * The mark above a start screen's question: the app's mascot or logo, centred, placed first wherever it is written.
 */
export interface StartScreenMarkProps {
  children: React.ReactNode;
}
export declare function StartScreenMark(props: StartScreenMarkProps): React.JSX.Element;

/**
 * One suggested first message of a start screen: a group word over its text.
 */
export declare const Suggestion: any;

/**
 * The empty start of a conversation: the mark (`StartScreenMark`, shown first), the question, one line, then the
 * rest of `children` (the composer), the suggestions and one status line, centred in the measure of a chat.
 */
export interface StartScreenProps {
  title: ReactNode;
  description?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  /**
   * @default []
   */
  suggestions?: readonly Suggestion[];
  /**
   * @default "Try asking"
   */
  suggestionsLabel?: string;
  status?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
  children?: React.ReactNode;
  className?: string;
}
export declare function StartScreen(props: StartScreenProps): React.JSX.Element;

/**
 * One step of a flow; `current` marks the one shown.
 */
export declare const FlowStep: any;

/**
 * The header of a full-page flow (a new workspace, a first run): the mark (`children`) and title, the steps, and a
 * close button that keeps the draft. When it is narrow only the current step shows, with its place among them.
 */
export interface FlowHeaderProps {
  title: ReactNode;
  /**
   * @default []
   */
  steps?: readonly FlowStep[];
  /**
   * Where closing leads; without it the close button runs `onClose`.
   */
  closeHref?: string;
  onClose?: () => void;
  /**
   * @default "Close and keep the draft"
   */
  closeLabel?: string;
  children?: React.ReactNode;
  className?: string;
}
export declare function FlowHeader(props: FlowHeaderProps): React.JSX.Element;

/**
 * Shows a toast in the `Toaster`: `toast("Saved")`, `toast.success(…)`, `toast.error(…)`.
 */
export declare const toast: typeof import("sonner").toast;
