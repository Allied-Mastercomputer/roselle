# Popover

A panel that floats next to what opened it.

## Props

`Popover` takes the props of radix-ui's `Popover.Root`: `children`, `open`, `defaultOpen`, `onOpenChange`, `modal`.

## Parts

### PopoverTrigger

What opens the popover. `PopoverTrigger` takes the props of radix-ui's `Popover.Trigger`: `asChild`.

### PopoverAnchor

What the popover is placed against, when that is not its trigger. `PopoverAnchor` takes the props of radix-ui's `Popover.Anchor`: `asChild`, `virtualRef`.

### PopoverContent

The floating panel. `PopoverContent` takes the props of radix-ui's `Popover.Content`: `forceMount`, `asChild`, `side`, `sideOffset`, `align`, `alignOffset`, `arrowPadding`, `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `sticky`, `hideWhenDetached`, `updatePositionStrategy`, `deferPointerDownOutside`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`.

## Preview

- **Open**

## In a design

```js
const { Popover, PopoverTrigger, PopoverAnchor, PopoverContent } = window.Allied;
```
