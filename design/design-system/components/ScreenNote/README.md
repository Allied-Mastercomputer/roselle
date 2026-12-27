# ScreenNote

A short line that floats over the screen: a size, what to do next, what was just done. It takes no pointer.

## Props

`ScreenNote` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `tone` | `"neutral" \| "warning" \| "danger" \| "success"` | `"neutral"` | The colour of the icon. |
| `detail` | `string` |  | What it means for what goes on, under the line, as for a microphone that was lost. |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Notes**: A size, and what was just done.

## In a design

```js
const { ScreenNote } = window.Allied;
```
