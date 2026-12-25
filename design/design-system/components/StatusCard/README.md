# StatusCard

What a workspace is doing or waits for, at the top of its page: a `title` behind the state's dot, a fact at the end of the row (`trailing`: a cost, a time), a text and the `actions` that move it on. The left edge takes the state's colour.

## Props

`StatusCard` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` (required) | `RunStatus` |  |  |
| `title` (required) | `ReactNode` |  |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  |  |

## Preview

- **States**: Work that waits for an answer, and work that runs.

## In a design

```js
const { StatusCard } = window.Allied;
```
