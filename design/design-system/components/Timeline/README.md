# Timeline

A recording laid out over its `length`, one `TimelineRow` per part of it, with the line of the moment that is shown at `position`. Both are in the same unit, as are the blocks.

## Props

`Timeline` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `length` (required) | `number` |  |  |
| `position` (required) | `number` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### TimelineRuler

The times over the rows, first in a `Timeline`: pressing or dragging along it shows that moment, and so do the arrow keys, one `step` at a time. A mark is a moment to come back to, with its name as a tooltip. `TimelineRuler` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What is moved, for assistive technology. |
| `length` (required) | `number` |  |  |
| `position` (required) | `number` |  |  |
| `step` | `number` | `1` |  |
| `ticks` (required) | `readonly { readonly at: number; readonly label: string; }[]` |  |  |
| `marks` | `readonly { readonly at: number; readonly label: string; }[]` | `[]` |  |
| `onSeek` (required) | `(position: number) => void` |  |  |

### TimelineRow

One part of the recording: its icon and name, then what happens in it. `tall` is for the recording itself. `TimelineRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `tall` | `boolean` | `false` |  |
| `children` | `React.ReactNode` |  |  |

### TimelineBlock

A stretch of a row, from `start` to `end` of the `length`: a clip with its frames in `media`, or a block with its words. With `onRangeChange` it is dragged to another time, and by its ends made longer or shorter; the arrow keys do the same, with Shift for its end. A `fixed` one, such as a clip, moves only at its ends. `TimelineBlock` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `start` (required) | `number` |  |  |
| `end` (required) | `number` |  |  |
| `length` (required) | `number` |  |  |
| `label` (required) | `string` |  |  |
| `icon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | What kind of block it is, before its words. |
| `detail` | `string` |  | A little more, after its words. |
| `tone` | `"warning" \| "danger" \| "success" \| "accent" \| "info"` | `"accent"` |  |
| `media` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `selected` | `boolean` | `false` |  |
| `fixed` | `boolean` | `false` |  |
| `onSelect` (required) | `() => void` |  |  |
| `onRangeChange` | `(range: [number, number]) => void` |  |  |

### TimelineWave

The loudness of a sound over a row, each of `levels` from 0 to 1; it dims where the sound is `muted`. `TimelineWave` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `levels` (required) | `readonly number[]` |  |  |
| `muted` | `boolean` | `false` |  |

## Preview

- **Default**: A recording in two parts, with a zoom to drag, the camera and a voice.

## In a design

```js
const { Timeline, TimelineRuler, TimelineRow, TimelineBlock, TimelineWave } = window.Allied;
```
