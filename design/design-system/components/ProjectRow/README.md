# ProjectRow

One project in the list of a machine's projects: its mark, name and badges, its folder, the figures its app gives (`facts`), what state it is in (`status`), when it was opened (`meta`) and what can be done to it (`actions`). With `onOpen` the name opens it, and the whole row is its target. `dimmed` is a project that cannot be opened.

## Props

`ProjectRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` (required) | `string` |  |  |
| `path` (required) | `string` |  |  |
| `mark` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `badges` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `facts` | `readonly string[]` | `[]` |  |
| `status` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `meta` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `onOpen` | `() => void` |  |  |
| `dimmed` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Parts

### ProjectList

Projects one under the other, on one ground, split by hairlines. `ProjectList` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The list's name for screen readers. |
| `className` | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Projects**: A project up to date, one not trusted yet, and one whose folder is gone.

## In a design

```js
const { ProjectRow, ProjectList } = window.Allied;
```
