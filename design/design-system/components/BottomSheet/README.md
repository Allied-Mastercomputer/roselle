# BottomSheet

A panel that rises from the bottom over the screen, for a choice or a short task that keeps the screen in sight. A drag down, a tap beside it, Escape or its own action closes it. It is as tall as its content; with two `detents` it rests at either, and a drag or a tap on the handle moves between them. With `modal={false}` the screen behind stays undimmed and in use, for a note about what it shows. It lives in the `overlay` of its `Screen`, one at a time; `Sheet` is the web's side panel. `head` puts the tabs of the sheet, or the thing it is about, in place of the title, and `closeButton` a button that closes it in place of the handle.

## Props

`BottomSheet` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` (required) | `boolean` |  |  |
| `modal` | `boolean` | `true` |  |
| `handle` | `boolean` | `true` | The bar at the top that says the sheet can be dragged; without it the sheet stays put until answered. |
| `closeButton` | `string` |  | The name of a button at the end of the top that closes the sheet, which then has no handle and can still be dragged. |
| `detents` | `readonly SheetDetent[]` |  | The heights it rests at, the first one when it opens. |
| `resizeLabel` | `string` |  | The name of the handle of a sheet with two detents, for assistive technology. |
| `title` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `head` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | What stands at the top; the title and the description are then read by assistive technology alone. |
| `closeLabel` (required) | `string` |  | The name of the area beside the sheet, which closes it, for assistive technology. |
| `onClose` (required) | `() => void` |  |  |
| `children` | `React.ReactNode` |  |  |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | The sheet's buttons, stacked, the main one first. |
| `centred` | `boolean` | `false` | Sets the title and the description in the middle. |
| `flush` | `boolean` | `false` | Runs the children from edge to edge, for a plain `ListSection`. |
| `height` | `number` |  | Its height in pixels above the system's own bar, whatever it holds; at most what the screen has room for. |

## Helpers

- `SheetDetent`: A height a sheet rests at: about half of the screen, or all of it below the status bar.

## Preview

- **Open**: A choice over the screen it belongs to.
- **Two Heights**: A long list opens at half of the screen; drag or tap its handle for all of it.
- **With AHead**: Its own head and a button that closes it, in place of the title and the handle.

## In a design

```js
const { BottomSheet } = window.Allied;
```
