# ListSection

A titled group of rows with hairlines between them; `action` sits beside the title, `note` under the rows.

## Props

`ListSection` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `note` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Group**: Rows under a title, with an action beside it and a note under them.

## In a design

```js
const { ListSection } = window.Allied;
```
