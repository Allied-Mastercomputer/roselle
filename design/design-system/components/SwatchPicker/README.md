# SwatchPicker

One colour of a few, each a round dot, with a ring around the picked one.

## Props

`SwatchPicker` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the colour is for, for assistive technology. |
| `swatches` (required) | `readonly Swatch[]` |  |  |
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |
| `disabled` | `boolean` | `false` |  |
| `check` | `boolean` | `false` | Draws a check on the picked one. |
| `fill` | `boolean` | `false` | Spreads the dots evenly over the width, in one row. |
| `className` | `string` |  |  |

## Helpers

- `Swatch`: One colour to pick.

## Preview

- **Colours**: The colours an app marks with; they are the app's own.
- **Filling**: Spread over a row, with a check on the picked one.

## In a design

```js
const { SwatchPicker } = window.Allied;
```
