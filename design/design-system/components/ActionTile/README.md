# ActionTile

One of the few things a window is opened for, as a tall button: its icon and name, with the key that does it from anywhere in `hint`. One tile of a row is `primary`; `live` colours the icon of one that starts a recording.

## Props

`ActionTile` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `hint` | `string` |  |  |
| `primary` | `boolean` | `false` |  |
| `live` | `boolean` | `false` |  |
| `onClick` (required) | `() => void` |  |  |

## Preview

- **Two**: The two things a window is opened for.

## In a design

```js
const { ActionTile } = window.Allied;
```
