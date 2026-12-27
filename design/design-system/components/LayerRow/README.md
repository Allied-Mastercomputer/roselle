# LayerRow

One thing on a sheet, in the order they lie on each other: its name picks it, and it can be hidden and held fast.

## Props

`LayerRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `name` (required) | `string` |  |  |
| `selected` (required) | `boolean` |  |  |
| `shown` (required) | `boolean` |  |  |
| `locked` (required) | `boolean` |  | It is seen, but cannot be moved or changed by accident. |
| `shownLabel` (required) | `string` |  | The names of the two buttons, for assistive technology. |
| `lockedLabel` (required) | `string` |  |  |
| `onSelect` (required) | `() => void` |  |  |
| `onShownChange` (required) | `(shown: boolean) => void` |  |  |
| `onLockedChange` (required) | `(locked: boolean) => void` |  |  |

## Preview

- **Things**: Chosen, hidden, and held fast.

## In a design

```js
const { LayerRow } = window.Allied;
```
