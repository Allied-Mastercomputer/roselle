# Around

Puts bars around `part` of what it fills. Each is measured first, so nothing leaves the screen: the tools stand at the right, or else at the left, or else inside at the right; the bar of the last acts stands below, or else above, or else inside at the bottom, and never over the tools.

## Props

`Around` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `part` (required) | `Box` |  |  |
| `beside` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | The tools, an upright bar. |
| `below` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | What ends the work, and under it what is in hand. |
| `above` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A few words at the upper left corner, such as how large the part is. |

## Preview


## In a design

```js
const { Around } = window.Allied;
```
