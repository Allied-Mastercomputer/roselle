# EdgeTab

A small tab that stays on an `edge` of the screen while the app has no window: pointed at or pressed, it opens what the app puts beside it. It is faint until the pointer comes near, or while `aria-expanded` is not set. The app moves it along the edges, from `onPointerDown` on.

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
