# IconButton

A button that shows only an icon: `label` names it for assistive technology and in its tooltip, which needs a `TooltipProvider` above it.

## Props

`IconButton` takes the props below and the props of `Button` (except `aria-label`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `asChild` | `boolean` |  |  |
| `variant` | `"link" \| "warning" \| "default" \| "secondary" \| "outline" \| "accent" \| "destructive" \| "ghost" \| "danger-solid"` | `"ghost"` |  |
| `size` | `"default" \| "sm" \| "lg" \| "icon" \| "icon-sm" \| "icon-xs"` | `"icon"` |  |
| `label` (required) | `string` |  |  |

## Preview

- **Variants**

## In a design

```js
const { IconButton } = window.Allied;
```
