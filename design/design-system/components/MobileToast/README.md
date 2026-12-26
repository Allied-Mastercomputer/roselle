# MobileToast

A short word that something is done, over the bottom of the screen, one at a time; `action` undoes it or opens it. It leaves by itself: with `onDone` it says when, later when there is an action to reach.

## Props

`MobileToast` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `RunStatus` | `"success"` |  |
| `children` (required) | `React.ReactNode` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | At most one, never a "Dismiss". |
| `onDone` | `() => void` |  |  |

## Preview

- **Results**: Done, with a way back, and failed.

## In a design

```js
const { MobileToast } = window.Allied;
```
