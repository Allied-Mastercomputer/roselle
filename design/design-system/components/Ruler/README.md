# Ruler

Numbers along one edge of a view, which count the pixels of the sheet in it. The app tells where the sheet begins and how much it is enlarged; `from` and `to` mark how far what is chosen reaches.

## Props

`Ruler` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `axis` (required) | `"x" \| "y"` |  |  |
| `length` (required) | `number` |  | How long the ruler is on the screen, in pixels. |
| `start` (required) | `number` |  | Where the sheet begins on it. |
| `scale` (required) | `number` |  | Pixels on the screen for one of the sheet. |
| `from` | `number` |  |  |
| `to` | `number` |  |  |

## Parts

### SheetGrid

Lines to hold things to, over the sheet they stand on; never a part of the picture itself. `SheetGrid` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `step` (required) | `number` |  |  |

### SheetClear

What shows through a sheet without a ground: small squares, as every picture editor draws nothing. `SheetClear` takes no props.

## Preview

- **Sheet**: The rulers of a view, a sheet without a ground, and its grid.

## In a design

```js
const { Ruler, SheetGrid, SheetClear } = window.Allied;
```
