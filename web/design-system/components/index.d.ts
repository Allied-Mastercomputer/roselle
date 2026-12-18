// The components on `window.Allied`, typed for reading: the bundle is plain JavaScript over the page's React.
// Generated from @allied/ui; edit the components there.
import type * as React from "react";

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

// badge

/**
 * A short label: a count, a kind or a run state.
 */
export interface BadgeProps extends React.ComponentPropsWithRef<"span"> {
  /**
   * @default "default"
   */
  variant?: "default" | "secondary" | "destructive" | "outline" | "waiting" | "running" | "success" | "danger" | "warning" | "info";
  /**
   * @default false
   */
  asChild?: boolean;
}
export declare function Badge(props: BadgeProps): React.JSX.Element;

// button

/**
 * The classes of a button by variant and size, for elements that look like one.
 */
export declare const buttonVariants: (props?: (ConfigVariants<{ variant: { default: string; destructive: string; outline: string; secondary: string; ghost: string; link: string; }; size: { default: string; sm: string; lg: string; icon: string; }; }> & ClassProp) | undefined) => string;

/**
 * A button; `asChild` renders its single child (a link, say) with the button's look.
 */
export interface ButtonProps extends React.ComponentPropsWithRef<"button"> {
  /**
   * @default "default"
   */
  variant?: "link" | "default" | "secondary" | "destructive" | "outline" | "ghost";
  /**
   * @default "default"
   */
  size?: "default" | "sm" | "lg" | "icon";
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

// cn

/**
 * Joins class names; a later Tailwind class wins over an earlier one of the same group.
 */
export declare const cn: (...inputs: ClassValue[]) => string;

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

// command-dialog

/**
 * A command list in a modal window, as the command palette uses it.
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
  heading?: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<AwaitedReactNode>;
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
 * The dialog's window; `closeLabel` names its close button for assistive technology. On touch screens it takes the
 * focus itself instead of its first field.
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
  /**
   * Whether keyboard navigation should loop around
   */
  loop?: boolean;
  side?: "top" | "right" | "bottom" | "left";
  /**
   * @default 4
   */
  sideOffset?: number;
  align?: "center" | "start" | "end";
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"top" | "right" | "bottom" | "left", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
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
  onSelect?: (event: Event) => void;
  asChild?: boolean;
  disabled?: boolean;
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
  onSelect?: (event: Event) => void;
  asChild?: boolean;
  disabled?: boolean;
  checked?: CheckedState;
  textValue?: string;
  onCheckedChange?: (checked: boolean) => void;
}
export declare function DropdownMenuCheckboxItem(props: DropdownMenuCheckboxItemProps): React.JSX.Element;

/**
 * A set of items of which one is chosen.
 */
export interface DropdownMenuRadioGroupProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
  value?: string;
  onValueChange?: (value: string) => void;
}
export declare function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps): React.JSX.Element;

/**
 * One choice of a radio group.
 */
export interface DropdownMenuRadioItemProps extends React.ComponentPropsWithRef<"div"> {
  onSelect?: (event: Event) => void;
  asChild?: boolean;
  disabled?: boolean;
  value: string;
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
  asChild?: boolean;
  disabled?: boolean;
  textValue?: string;
  inset?: boolean;
}
export declare function DropdownMenuSubTrigger(props: DropdownMenuSubTriggerProps): React.JSX.Element;

/**
 * The panel of a nested menu.
 */
export interface DropdownMenuSubContentProps extends React.ComponentPropsWithRef<"div"> {
  asChild?: boolean;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with React animation libraries.
   */
  forceMount?: true;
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
  collisionPadding?: number | Partial<Record<"top" | "right" | "bottom" | "left", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
}
export declare function DropdownMenuSubContent(props: DropdownMenuSubContentProps): React.JSX.Element;

// empty-state

/**
 * What a place holds when it holds nothing yet: what is missing and what to do next, with the action to do it.
 */
export interface EmptyStateProps {
  title: string;
  hint: string;
  children?: React.ReactNode;
}
export declare function EmptyState(props: EmptyStateProps): React.JSX.Element;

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
  variant?: "link" | "default" | "secondary" | "destructive" | "outline" | "ghost";
  /**
   * @default "icon"
   */
  size?: "default" | "sm" | "lg" | "icon";
  label: string;
}
export declare function IconButton(props: IconButtonProps): React.JSX.Element;

// input

/**
 * A single-line text field.
 */
export interface InputProps extends React.ComponentPropsWithRef<"input"> {}
export declare function Input(props: InputProps): React.JSX.Element;

// markdown

/**
 * Markdown from the model, CJK aware. `streaming` renders unfinished blocks (an open code fence, half a table) as
 * they will end up, so text does not jump while it arrives.
 */
export interface MarkdownProps {
  text: string;
  /**
   * @default false
   */
  streaming?: boolean;
  className?: string;
}
export declare function Markdown(props: MarkdownProps): React.JSX.Element;

// page

/**
 * A route's content column; `width` takes the chat or reader measure from the tokens.
 */
export interface PageProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * @default "full"
   */
  width?: "full" | "chat" | "reader";
}
export declare function Page(props: PageProps): React.JSX.Element;

/**
 * A page's title and the line under it.
 */
export interface PageHeaderProps {
  title: string;
  description: string;
  children?: React.ReactNode;
}
export declare function PageHeader(props: PageHeaderProps): React.JSX.Element;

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
  side?: "top" | "right" | "bottom" | "left";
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
  collisionPadding?: number | Partial<Record<"top" | "right" | "bottom" | "left", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
}
export declare function PopoverContent(props: PopoverContentProps): React.JSX.Element;

// progress

/**
 * A bar that fills to `value` percent.
 */
export interface ProgressProps extends React.ComponentPropsWithRef<"div"> {
  value?: number;
  max?: number;
  getValueLabel?: (value: number, max: number) => string;
  asChild?: boolean;
}
export declare function Progress(props: ProgressProps): React.JSX.Element;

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

// section-header

/**
 * A section's heading in the label style, with an optional icon and an action or link at its end.
 */
export interface SectionHeaderProps {
  title: string;
  icon?: LucideIcon;
  /**
   * The heading's id, for the section's `aria-labelledby`.
   */
  id?: string;
  children?: React.ReactNode;
}
export declare function SectionHeader(props: SectionHeaderProps): React.JSX.Element;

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
}
export declare function SelectTrigger(props: SelectTriggerProps): React.JSX.Element;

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
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  align?: "center" | "start" | "end";
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"top" | "right" | "bottom" | "left", number>>;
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
  side?: "top" | "right" | "bottom" | "left";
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

// skeleton

/**
 * A pulsing block standing in for content that is loading.
 */
export interface SkeletonProps extends React.ComponentPropsWithRef<"div"> {}
export declare function Skeleton(props: SkeletonProps): React.JSX.Element;

// sonner

/**
 * Where toasts appear, in the token colours; `theme` is the app's colour mode.
 */
export interface ToasterProps {
  id?: string;
  invert?: boolean;
  theme?: "light" | "dark" | "system";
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

// switch

/**
 * An on and off toggle.
 */
export interface SwitchProps extends React.ComponentPropsWithRef<"button"> {
  checked?: boolean;
  defaultChecked?: boolean;
  required?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  asChild?: boolean;
}
export declare function Switch(props: SwitchProps): React.JSX.Element;

// table

/**
 * A data table that scrolls sideways on narrow screens.
 */
export interface TableProps extends React.ComponentPropsWithRef<"table"> {}
export declare function Table(props: TableProps): React.JSX.Element;

/**
 * The table's header rows.
 */
export interface TableHeaderProps extends React.ComponentPropsWithRef<"thead"> {}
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

// tabs

/**
 * Panels switched by a row of triggers.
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
 * The row of triggers.
 */
export interface TabsListProps extends React.ComponentPropsWithRef<"div"> {
  loop?: boolean;
  asChild?: boolean;
}
export declare function TabsList(props: TabsListProps): React.JSX.Element;

/**
 * One trigger.
 */
export interface TabsTriggerProps extends React.ComponentPropsWithRef<"button"> {
  value: string;
  asChild?: boolean;
}
export declare function TabsTrigger(props: TabsTriggerProps): React.JSX.Element;

/**
 * One panel.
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

// textarea

/**
 * A multi-line text field that grows with its content up to its max height.
 */
export interface TextareaProps extends React.ComponentPropsWithRef<"textarea"> {}
export declare function Textarea(props: TextareaProps): React.JSX.Element;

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
  side?: "top" | "right" | "bottom" | "left";
  /**
   * @default 0
   */
  sideOffset?: number;
  align?: "center" | "start" | "end";
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Element | Boundary[];
  collisionPadding?: number | Partial<Record<"top" | "right" | "bottom" | "left", number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  updatePositionStrategy?: UpdatePositionStrategy;
}
export declare function TooltipContent(props: TooltipContentProps): React.JSX.Element;

/**
 * Shows a toast in the `Toaster`: `toast("Saved")`, `toast.success(…)`, `toast.error(…)`.
 */
export declare const toast: typeof import("sonner").toast;
