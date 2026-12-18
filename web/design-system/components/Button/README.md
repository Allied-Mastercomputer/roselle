# Button

A button; `asChild` renders its single child (a link, say) with the button's look.

## Props

`Button` takes the props below and the attributes of `<button>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"link" \| "default" \| "secondary" \| "destructive" \| "outline" \| "ghost"` | `"default"` |  |
| `size` | `"default" \| "sm" \| "lg" \| "icon"` | `"default"` |  |
| `asChild` | `boolean` | `false` |  |

## Helpers

- `buttonVariants`: The classes of a button by variant and size, for elements that look like one.

## Preview

- **Default**
- **Variants**: Every variant side by side.
- **Disabled**

## In a design

```js
const { Button } = window.Allied;
```
