# MediaTile

A picture or a recording in a grid: its `media`, a `tag` on it (the kind, the length), its name and a `detail`. With `selected` it is picked and unpicked, marked by a frame and a tick; without it the tile opens or acts at once. `MediaPlaceholder` is its `media` while there is no picture. `onOpen` is the double click of a tile that is picked by a click, as in a folder.

## Props

`MediaTile` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `media` (required) | `ReactNode` |  |  |
| `tag` | `string` |  |  |
| `badge` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | Its state, a small `Badge`, when there is something to know before it is opened. |
| `title` (required) | `string` |  |  |
| `detail` | `string` |  |  |
| `selected` | `boolean` |  |  |
| `onSelect` (required) | `() => void` |  |  |
| `onOpen` | `() => void` |  |  |

## Parts

### MediaPlaceholder

Stands where a picture is not there yet, or cannot be: an icon in the middle, and `busy` while it is on its way. `MediaPlaceholder` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `busy` | `boolean` | `false` |  |

## Preview

- **Picked**: Two of a grid, one picked.
- **States**: No picture yet, no picture to have, and a state to know about.

## In a design

```js
const { MediaTile, MediaPlaceholder } = window.Allied;
```
