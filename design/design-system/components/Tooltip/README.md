# Tooltip

A hint shown on hover or focus.

## Props

`Tooltip` takes the props of radix-ui's `Tooltip.Root`: `children`, `open`, `defaultOpen`, `onOpenChange`, `delayDuration`, `disableHoverableContent`.

## Parts

### TooltipProvider

Shares the open delay among the tooltips below it. `TooltipProvider` takes the props of radix-ui's `Tooltip.Provider`: `children`, `delayDuration`, `skipDelayDuration`, `disableHoverableContent`.

### TooltipTrigger

The element the hint describes. `TooltipTrigger` takes the props of radix-ui's `Tooltip.Trigger`: `asChild`.

### TooltipContent

The hint's bubble. `TooltipContent` takes the props of radix-ui's `Tooltip.Content`: `forceMount`, `aria-label`, `onEscapeKeyDown`, `onPointerDownOutside`, `asChild`, `side`, `sideOffset`, `align`, `alignOffset`, `arrowPadding`, `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `sticky`, `hideWhenDetached`, `updatePositionStrategy`.

### Hint

The name of a control that shows only its icon, and the `keys` that do the same, held together. `Hint` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` (required) | `ReactNode` |  |  |
| `keys` | `readonly string[]` | `[]` |  |
| `side` | `"left" \| "right" \| "top" \| "bottom"` |  |  |
| `offset` | `number` |  | How far from the control it stands, in pixels, such as clear of the bar the control is in. |
| `open` | `boolean` |  | Keeps it in sight, as in a picture of it. |
| `children` (required) | `React.ReactNode` |  | The one control it is about. |

## Preview

- **Open**
- **Keys**: The name of a control that shows only its icon, with its keys.

## In a design

```js
const { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent, Hint } = window.Allied;
```
