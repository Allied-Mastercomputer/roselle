# PhoneToast

A short word that something is done, over the bottom of the screen; `action` undoes it or opens it.

## Props

`PhoneToast` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `RunStatus` | `"success"` |  |
| `children` (required) | `React.ReactNode` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **Results**: Done, with a way back, and failed.

## In a design

```js
const { PhoneToast } = window.Allied;
```
