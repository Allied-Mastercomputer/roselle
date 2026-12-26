# MediaTile

A picture or a recording in a grid: its `media`, a `tag` on it (the kind, the length), its name and a `detail`. With `selected` it is picked and unpicked, marked by a frame and a tick; without it the tile opens or acts at once. `onOpen` is the double click of a tile that is picked by a click, as in a folder.

## Props

`MediaTile` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `media` (required) | `ReactNode` |  |  |
| `tag` | `string` |  |  |
| `title` (required) | `string` |  |  |
| `detail` | `string` |  |  |
| `selected` | `boolean` |  |  |
| `onSelect` (required) | `() => void` |  |  |
| `onOpen` | `() => void` |  |  |

## Preview

- **Picked**: Two of a grid, one picked.

## In a design

```js
const { MediaTile } = window.Allied;
```
