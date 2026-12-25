# DropdownMenu

A menu opened from a trigger.

## Props

`DropdownMenu` takes the props of radix-ui's `DropdownMenu.Root`: `children`, `dir`, `open`, `defaultOpen`, `onOpenChange`, `modal`.

## Parts

### DropdownMenuPortal

Renders the menu at the end of the document. `DropdownMenuPortal` takes the props of radix-ui's `DropdownMenu.Portal`: `children`, `container`, `forceMount`.

### DropdownMenuTrigger

What opens the menu. `DropdownMenuTrigger` takes the props of radix-ui's `DropdownMenu.Trigger`: `asChild`.

### DropdownMenuContent

The menu's panel. `DropdownMenuContent` takes the props of radix-ui's `DropdownMenu.Content`: `asChild`, `loop`, `side`, `sideOffset`, `align`, `alignOffset`, `arrowPadding`, `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `sticky`, `hideWhenDetached`, `updatePositionStrategy`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onCloseAutoFocus`, `forceMount`.

### DropdownMenuGroup

A group of related items. `DropdownMenuGroup` takes the props of radix-ui's `DropdownMenu.Group`: `asChild`.

### DropdownMenuItem

One item; `inset` lines it up with items that carry an indicator. `DropdownMenuItem` takes the props below and the props of radix-ui's `DropdownMenu.Item`: `disabled`, `onSelect`, `asChild`, `textValue`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `inset` | `boolean` |  |  |
| `variant` | `"default" \| "destructive"` | `"default"` |  |

### DropdownMenuCheckboxItem

An item that toggles on and off. `DropdownMenuCheckboxItem` takes the props of radix-ui's `DropdownMenu.CheckboxItem`: `disabled`, `onSelect`, `asChild`, `checked`, `onCheckedChange`, `textValue`.

### DropdownMenuRadioGroup

A set of items of which one is chosen. `DropdownMenuRadioGroup` takes the props of radix-ui's `DropdownMenu.RadioGroup`: `value`, `asChild`, `onValueChange`.

### DropdownMenuRadioItem

One choice of a radio group. `DropdownMenuRadioItem` takes the props of radix-ui's `DropdownMenu.RadioItem`: `disabled`, `value`, `onSelect`, `asChild`, `textValue`.

### DropdownMenuLabel

A heading inside the menu. `DropdownMenuLabel` takes the props below and the props of radix-ui's `DropdownMenu.Label`: `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `inset` | `boolean` |  |  |

### DropdownMenuSeparator

A line between groups. `DropdownMenuSeparator` takes the props of radix-ui's `DropdownMenu.Separator`: `asChild`.

### DropdownMenuShortcut

The key shortcut shown at the end of an item. `DropdownMenuShortcut` takes the attributes of `<span>`.

### DropdownMenuSub

A nested menu. `DropdownMenuSub` takes the props of radix-ui's `DropdownMenu.Sub`: `children`, `open`, `defaultOpen`, `onOpenChange`.

### DropdownMenuSubTrigger

The item that opens a nested menu. `DropdownMenuSubTrigger` takes the props below and the props of radix-ui's `DropdownMenu.SubTrigger`: `disabled`, `asChild`, `textValue`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `inset` | `boolean` |  |  |

### DropdownMenuSubContent

The panel of a nested menu. `DropdownMenuSubContent` takes the props of radix-ui's `DropdownMenu.SubContent`: `asChild`, `loop`, `sideOffset`, `align`, `alignOffset`, `arrowPadding`, `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `sticky`, `hideWhenDetached`, `updatePositionStrategy`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `forceMount`.

## Preview

- **Open**: Every item kind, open.

## In a design

```js
const { DropdownMenu, DropdownMenuPortal, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } = window.Allied;
```
