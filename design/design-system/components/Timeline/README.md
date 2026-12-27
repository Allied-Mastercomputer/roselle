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

### TimelineRow

One part of the recording: its icon and name, then what happens in it. `tall` is for the recording itself. `TimelineRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `tall` | `boolean` | `false` |  |
| `children` | `React.ReactNode` |  |  |

### TimelineBlock

A stretch of a row, from `start` to `end` of the `length`: a clip with its frames in `media`, or a block with its words. `TimelineBlock` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `start` (required) | `number` |  |  |
| `end` (required) | `number` |  |  |
| `length` (required) | `number` |  |  |
| `label` (required) | `string` |  |  |
| `tone` | `"warning" \| "success" \| "accent" \| "info"` | `"accent"` |  |
| `media` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `selected` | `boolean` | `false` |  |
| `onSelect` (required) | `() => void` |  |  |

### TimelineWave

The loudness of a sound over a row, each of `levels` from 0 to 1; it dims where the sound is `muted`. `TimelineWave` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `levels` (required) | `readonly number[]` |  |  |
| `muted` | `boolean` | `false` |  |

## Preview

- **Default**: A recording in two parts, with a zoom, the camera and a voice.

## In a design

```js
const { Timeline, TimelineRow, TimelineBlock, TimelineWave } = window.Allied;
```
