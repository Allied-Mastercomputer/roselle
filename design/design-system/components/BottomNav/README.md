# BottomNav

The app's three to five main places, in reach of the thumb; the one shown is marked by its text and its icon.

## Props

`BottomNav` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The navigation's name for assistive technology. |
| `items` (required) | `readonly BottomNavItem[]` |  |  |
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |

## Helpers

- `BottomNavItem`: One place of the bottom navigation.

## Preview

- **Places**: Four places, one with things waiting.

## In a design

```js
const { BottomNav } = window.Allied;
```
