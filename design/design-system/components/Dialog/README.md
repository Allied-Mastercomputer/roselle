# Dialog

A modal window.

## Props

`Dialog` takes the props of radix-ui's `Dialog.Root`: `children`, `open`, `defaultOpen`, `onOpenChange`, `modal`.

## Parts

### DialogTrigger

What opens the dialog. `DialogTrigger` takes the props of radix-ui's `Dialog.Trigger`: `asChild`.

### DialogPortal

Renders the dialog at the end of the document. `DialogPortal` takes the props of radix-ui's `Dialog.Portal`: `children`, `container`, `forceMount`.

### DialogClose

What closes the dialog. `DialogClose` takes the props of radix-ui's `Dialog.Close`: `asChild`.

### DialogOverlay

The scrim behind the dialog. `DialogOverlay` takes the props of radix-ui's `Dialog.Overlay`: `forceMount`, `asChild`.

### DialogContent

The dialog's window; `closeLabel` names its close button for assistive technology, and `closeHidden` keeps that button from sight where a key or the scrim closes it. On touch screens it takes the focus itself instead of its first field. `DialogContent` takes the props below and the props of radix-ui's `Dialog.Content`: `forceMount`, `asChild`, `deferPointerDownOutside`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `closeLabel` (required) | `string` |  |  |
| `closeHidden` | `boolean` | `false` |  |

### DialogHeader

The dialog's title block. `DialogHeader` takes the attributes of `<div>`.

### DialogFooter

The dialog's action row. `DialogFooter` takes the attributes of `<div>`.

### DialogTitle

The dialog's title. `DialogTitle` takes the props of radix-ui's `Dialog.Title`: `asChild`.

### DialogDescription

A line under the dialog's title. `DialogDescription` takes the props of radix-ui's `Dialog.Description`: `asChild`.

## Preview

- **Open**

## In a design

```js
const { Dialog, DialogTrigger, DialogPortal, DialogClose, DialogOverlay, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } = window.Allied;
```
