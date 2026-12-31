# Timeline

A recording laid out over its `length`, one `TimelineRow` per part of it, with the line of the moment that is shown at `position`. Both are in the same unit, as are the blocks. `over` holds what goes through all rows: `TimelineMark`s and a `TimelineGuide`. To show a stretch of a long recording, take its start away from every place and give its length.

## Props

`Timeline` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `length` (required) | `number` |  |  |
| `position` (required) | `number` |  |  |
| `over` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### TimelineRuler

The times over the rows, first in a `Timeline`: pressing or dragging along it shows that moment, and so do the arrow keys, one `step` at a time, or ten with Shift. It tells where the pointer is and whether Alt is held (`free`); the app answers with the `position`, which may hold at something near. `aside` stands before the times. `TimelineRuler` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What is moved, for assistive technology. |
| `length` (required) | `number` |  |  |
| `position` (required) | `number` |  |  |
| `step` | `number` | `1` |  |
| `ticks` (required) | `readonly { readonly at: number; readonly label: string; }[]` |  |  |
| `aside` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `onSeek` (required) | `(position: number, free: boolean) => void` |  |  |

### TimelineMark

One moment to come back to, in `over`: a small flag on the times and a thin line through all rows. Its name is the tooltip, and stands beside the flag while it is `selected`. Marks too near to be told apart are one, with their `count`. `TimelineMark` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `at` (required) | `number` |  |  |
| `length` (required) | `number` |  |  |
| `label` (required) | `string` |  |  |
| `count` | `number` | `1` |  |
| `selected` | `boolean` | `false` |  |
| `onSelect` (required) | `() => void` |  |  |

### TimelineGuide

Where something stands while it is dragged, in `over`: a line through all rows with the time in `label`. It is thin and quiet while the thing moves freely, and in the accent once it is `caught` by something near. The time stands below the flags, so that a mark stays in sight. `TimelineGuide` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `at` (required) | `number` |  |  |
| `length` (required) | `number` |  |  |
| `label` (required) | `string` |  |  |
| `caught` | `boolean` | `false` |  |

### TimelineRow

One part of the recording: its icon and name, then what happens in it. `tall` is for the recording itself. `TimelineRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `tall` | `boolean` | `false` |  |
| `children` | `React.ReactNode` |  |  |

### TimelineBlock

A stretch of a row, from `start` to `end` of the `length`: a clip with its frames in `media`, or a block with its words. With `onRangeChange` it is dragged to another time, and by its ends made longer or shorter; the arrow keys move the block or the end that has the focus by one `step`, or ten with Shift. It tells where the pointer has it, and the app answers with the place it takes. Only what is inside the timeline is drawn, and an end outside it has no handle. A `fixed` one, such as a clip, moves only at its ends. The handles are small knobs on the very edges, so that hardly anything of the block is covered. `TimelineBlock` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `start` (required) | `number` |  |  |
| `end` (required) | `number` |  |  |
| `length` (required) | `number` |  |  |
| `step` | `number` | `1` |  |
| `label` (required) | `string` |  |  |
| `icon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | What kind of block it is, before its words. |
| `detail` | `string` |  | A little more, after its words. |
| `tone` | `"warning" \| "danger" \| "success" \| "accent" \| "info"` | `"accent"` |  |
| `media` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `selected` | `boolean` | `false` |  |
| `fixed` | `boolean` | `false` |  |
| `startLabel` | `string` | `"Start"` | The names of the two ends, for assistive technology. |
| `endLabel` | `string` | `"End"` |  |
| `onSelect` (required) | `() => void` |  |  |
| `onRangeChange` | `(range: [number, number], move: TimelineMove) => void` |  |  |
| `onRangeEnd` | `() => void` |  | It was let go, by the pointer or the keys. |

### TimelineWave

The loudness of a sound over a row, each of `levels` from 0 to 1; it dims where the sound is `muted`. `TimelineWave` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `levels` (required) | `readonly number[]` |  |  |
| `muted` | `boolean` | `false` |  |

## Helpers

- `TimelineMove`: What of a block is moved, and whether it should not hold at anything near (`free`, while Alt is held).

## Preview

- **Default**: A recording in two parts, with a zoom to drag, the camera and a voice.

## In a design

```js
const { Timeline, TimelineRuler, TimelineMark, TimelineGuide, TimelineRow, TimelineBlock, TimelineWave } = window.Allied;
```
