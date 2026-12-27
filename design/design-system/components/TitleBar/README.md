# TitleBar

The top of a window that draws its own frame: the app's mark, the window's name with a `status` after it, the window's own `actions`, then minimise, maximise and close, up against the corner. An empty stretch of it moves the window.

## Props

`TitleBar` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `title` (required) | `string` |  |  |
| `status` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | What the window is doing, a `Badge` or a short text. |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `minimizeLabel` | `string` |  | The name of the button that minimises, for assistive technology. |
| `onMinimize` | `() => void` |  | Minimises the window; without it there is no such button, as in a dialog. |
| `maximizeLabel` | `string` |  |  |
| `onMaximize` | `() => void` |  | Fills the screen with the window, or takes it back; without it there is no such button. |
| `closeLabel` (required) | `string` |  |  |
| `onClose` (required) | `() => void` |  |  |

## Preview

- **Main Window**: The main window: its mark, its state, a button of its own, minimise and close.
- **Only Close**: A window that only closes.

## In a design

```js
const { TitleBar } = window.Allied;
```
