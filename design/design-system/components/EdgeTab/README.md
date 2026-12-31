# EdgeTab

A thin line that stays on an `edge` of the screen while the app has no window. Only the line itself answers to the pointer, so nothing beside it is covered; pointed at, it grows into a tab with the app's mark. When the pointer rests there with no button held, or presses, the app puts something in its place, such as half an `ActionRing`. The app moves it along the edges, from `onPointerDown` on.

## Props

`EdgeTab` takes the props below and the attributes of `<button>` (except `aria-label`, `title`, `children`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `edge` (required) | `RingEdge` |  |  |
| `icon` (required) | `ReactNode` |  | The app's own mark. |
| `label` (required) | `string` |  |  |

## Preview

- **Default**: At rest on each edge, and open.

## In a design

```js
const { EdgeTab } = window.Allied;
```
