# MarkHandles

Around the mark that is chosen on a picture: an `outline` for one with a body, and its handles. The app draws the mark, and is told which handle was taken hold of; the mark itself is moved by its body. Each handle is easier to hit than it looks. While it is `moving` only the outline is left. The keyboard has ways of its own, so a screen reader hears nothing of them.

## Props

`MarkHandles` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `outline` | `MarkBounds` |  |  |
| `handles` (required) | `readonly MarkHandle[]` |  |  |
| `turned` | `number` | `0` | How far the mark is turned around its middle, in degrees; the handles are given as if it were not. |
| `moving` | `boolean` | `false` | It is being drawn, moved or resized: nothing stands in the way of seeing it. |
| `guides` | `readonly { readonly axis: "x" \| "y"; readonly at: number; }[]` | `[]` | Lines shown while the mark is dragged and stands in line with another one. |
| `onGrab` (required) | `(index: number, event: PointerEvent<HTMLSpanElement>) => void` |  |  |

## Helpers

- `MarkHandle`: One place a mark is taken hold of, in the pixels of the picture it stands on.
- `MarkBounds`: 
- `cornerHandles`: The four corners, for a mark whose size changes as a whole, such as words.
- `boxHandles`: The four corners and then the middle of each side, for a box.
- `turnHandle`: The handle that turns a mark, outside its upper right corner, where it covers nothing of it; it comes after the others.
- `lineHandles`: The two ends of a line or an arrow.

## Preview

- **Kinds**: A box with eight handles, words with four, and the two ends of a line.
- **Sizes**: The smaller the mark, the fewer: no middles, then one corner outside; and none while it is moved.

## In a design

```js
const { MarkHandles } = window.Allied;
```
