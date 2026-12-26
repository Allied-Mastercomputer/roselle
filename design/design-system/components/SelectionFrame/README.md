# SelectionFrame

The part of the screen in use, over everything else, placed in the pixels of its container. With `handles` it can still be resized; `tone="live"` is the frame around a recording; `shade` dims what lies outside.

## Props

`SelectionFrame` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `x` (required) | `number` |  |  |
| `y` (required) | `number` |  |  |
| `width` (required) | `number` |  |  |
| `height` (required) | `number` |  |  |
| `tone` | `"accent" \| "live"` | `"accent"` |  |
| `withHandles` | `boolean` | `false` |  |
| `shade` | `boolean` | `false` |  |

## Preview

- **Resizable**: An area that can still be resized, with the rest dimmed.
- **Live**: The frame around a recording.

## In a design

```js
const { SelectionFrame } = window.Allied;
```
