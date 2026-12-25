# AlertDialog

A modal question that must be answered before going on.

## Props

`AlertDialog` takes the props of radix-ui's `AlertDialog.Root`: `children`, `open`, `defaultOpen`, `onOpenChange`.

## Parts

### AlertDialogContent

The question's window, over a scrim. `AlertDialogContent` takes the props of radix-ui's `AlertDialog.Content`: `asChild`, `deferPointerDownOutside`, `onEscapeKeyDown`, `onFocusOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`, `forceMount`.

### AlertDialogHeader

The question's title block. `AlertDialogHeader` takes the attributes of `<div>`.

### AlertDialogFooter

The question's answers. `AlertDialogFooter` takes the attributes of `<div>`.

### AlertDialogTitle

The question. `AlertDialogTitle` takes the props of radix-ui's `AlertDialog.Title`: `asChild`.

### AlertDialogDescription

What answering yes does. `AlertDialogDescription` takes the props of radix-ui's `AlertDialog.Description`: `asChild`.

### AlertDialogAction

The yes answer; `destructive` marks one that loses work. `AlertDialogAction` takes the props below and the props of radix-ui's `AlertDialog.Action`: `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `destructive` | `boolean` | `false` |  |

### AlertDialogCancel

The no answer. `AlertDialogCancel` takes the props of radix-ui's `AlertDialog.Cancel`: `asChild`.

## Preview

- **Open**: A confirm before a risky action, open.

## In a design

```js
const { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } = window.Allied;
```
