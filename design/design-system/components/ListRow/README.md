# ListRow

One row of a list, as tall as its lines: the title alone, with a detail under it, or with a line over it too. Text wraps and the row grows. With `onSelect` the whole row is the button and a chevron says it opens something; `selected` marks the current one.

## Props

`ListRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `overline` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A short line over the title: where it is from, whose it is. |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | An icon, an `Avatar` or a number before the text. |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A value, a state or a control after the text; it takes the chevron's place. |
| `selected` | `boolean` | `false` |  |
| `onSelect` | `() => void` |  |  |

## Preview

- **Lines**: One, two and three lines; with a mark, a value, a control; the current one.

## In a design

```js
const { ListRow } = window.Allied;
```
