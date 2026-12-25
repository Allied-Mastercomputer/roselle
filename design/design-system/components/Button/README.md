# Button

A button; `asChild` renders its single child (a link, say) with the button's look.

## Props

`Button` takes the props below and the attributes of `<button>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"link" \| "default" \| "secondary" \| "outline" \| "accent" \| "destructive" \| "warning" \| "ghost"` | `"default"` |  |
| `size` | `"default" \| "sm" \| "lg" \| "icon" \| "icon-sm" \| "icon-xs"` | `"default"` |  |
| `asChild` | `boolean` | `false` |  |

## Helpers

- `buttonVariants`: The classes of a button by variant and size, for elements that look like one.

## Preview

- **Default**
- **Variants**: Every variant side by side.
- **Sizes**: The three heights (32, 36, 40) and the icon-only squares.
- **Disabled**

## In a design

```js
const { Button } = window.Allied;
```
