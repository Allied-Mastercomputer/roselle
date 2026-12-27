# CameraBubble

The person's own camera over the screen, from the moment it is switched on until the recording ends: what is seen here is what the video shows. `state` stands in for the picture while there is none, or over it while the recording is paused. `tools`, a `Toolbar`, stands above it while it is pointed at. The app moves it with the pointer.

## Props

`CameraBubble` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `shape` | `"round" \| "square" \| "wide"` | `"round"` |  |
| `size` | `"small" \| "default" \| "large"` | `"default"` |  |
| `picture` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `state` | `{ readonly icon: ReactNode; readonly label: string; readonly tone?: "neutral" \| "warning"; readonly action?: ReactNode; }` |  |  |
| `tools` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **Tools**: Pointed at, with what can be changed about it.
- **Shapes**: The three shapes, small.
- **States**: While there is no picture, and while the recording is paused.

## In a design

```js
const { CameraBubble } = window.Allied;
```
