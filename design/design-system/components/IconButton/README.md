# IconButton

A button that shows only an icon: `label` names it for assistive technology and in its tooltip, which needs a `TooltipProvider` above it.

## Props

`IconButton` takes the props below and the props of `Button` (except `aria-label`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `asChild` | `boolean` |  |  |
| `variant` | `"default" \| "warning" \| "link" \| "accent" \| "secondary" \| "outline" \| "ghost" \| "destructive" \| "danger-solid"` | `"ghost"` |  |
| `size` | `"icon" \| "default" \| "sm" \| "lg" \| "xl" \| "icon-sm" \| "icon-xs"` | `"icon"` |  |
| `label` (required) | `string` |  |  |

## Preview

- **Variants**

## In a design

```js
const { IconButton } = window.Allied;
```
