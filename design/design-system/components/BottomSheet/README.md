# BottomSheet

A panel that rises from the bottom over the screen, for a choice or a short task that keeps the screen in sight. A tap beside it, Escape or its own action closes it. With `modal={false}` the screen behind stays undimmed and in use, for a note about what it shows. It lives in the `overlay` of its `Screen`; `Sheet` is the web's side panel.

## Props

`BottomSheet` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` (required) | `boolean` |  |  |
| `modal` | `boolean` | `true` |  |
| `title` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `closeLabel` (required) | `string` |  | The name of the area beside the sheet, which closes it, for assistive technology. |
| `onClose` (required) | `() => void` |  |  |
| `children` | `React.ReactNode` |  |  |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | The sheet's buttons, stacked, the main one first. |

## Preview

- **Open**: A choice over the screen it belongs to.

## In a design

```js
const { BottomSheet } = window.Allied;
```
