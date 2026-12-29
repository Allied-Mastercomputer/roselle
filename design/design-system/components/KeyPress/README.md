# KeyPress

What was just pressed, over the screen and in the video: `keys` held together, the last one marked, or `text` that was typed. `count` says how often the same was pressed. It has no ground of its own beyond its look and takes no pointer.

## Props

`KeyPress` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `keys` | `readonly string[]` | `[]` |  |
| `text` | `string` |  |  |
| `count` | `number` | `1` |  |
| `look` | `"caps" \| "plate" \| "filled"` | `"filled"` |  |
| `size` | `"small" \| "large" \| "medium"` | `"medium"` |  |
| `scale` | `number` | `1` | How many times as large as its size says, for one that is made larger or smaller by hand. |

## Preview

- **Filled**: On one ground, the last key filled.
- **Caps**: Each key a cap of its own.
- **Plate**: Quiet words on a plate.
- **Sizes**: The three sizes.

## In a design

```js
const { KeyPress } = window.Allied;
```
