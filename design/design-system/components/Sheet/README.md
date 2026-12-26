# Sheet

A panel that slides in from an edge of the screen.

## Props

`Sheet` takes the props of radix-ui's `Dialog.Root`: `children`, `open`, `defaultOpen`, `onOpenChange`, `modal`.

## Parts

### SheetTrigger

What opens the sheet. `SheetTrigger` takes the props of radix-ui's `Dialog.Trigger`: `asChild`.

### SheetClose

What closes the sheet. `SheetClose` takes the props of radix-ui's `Dialog.Close`: `asChild`.

### SheetContent

The sheet's panel; `closeLabel` names its close button for assistive technology. `SheetContent` takes the props below and the props of radix-ui's `Dialog.Content`: `forceMount`, `asChild`, `deferPointerDownOutside`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `side` | `"top" \| "bottom" \| "right" \| "left"` | `"right"` |  |
| `closeLabel` (required) | `string` |  |  |

### SheetHeader

The sheet's title block. `SheetHeader` takes the attributes of `<div>`.

### SheetFooter

The sheet's action row. `SheetFooter` takes the attributes of `<div>`.

### SheetTitle

The sheet's title. `SheetTitle` takes the props of radix-ui's `Dialog.Title`: `asChild`.

### SheetDescription

A line under the sheet's title. `SheetDescription` takes the props of radix-ui's `Dialog.Description`: `asChild`.

## Preview


## In a design

```js
const { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription } = window.Allied;
```
