# ListSection

A titled group of rows with hairlines between them; `action` sits beside the title, `note` under the rows. The rows stand on one rounded surface; `plain` runs them from edge to edge, for a long list that is the whole screen.

## Props

`ListSection` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `label` | `string` |  | The group's name for assistive technology when no title is shown, as in a sheet that is titled itself. |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `note` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `plain` | `boolean` | `false` |  |
| `aligned` | `boolean` | `false` | The values at the end of the rows stand in one column, whether a row opens another screen or not. |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Group**: Rows under a title, with an action beside it and a note under them.

## In a design

```js
const { ListSection } = window.Allied;
```
