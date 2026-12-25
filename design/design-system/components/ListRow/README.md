# ListRow

One row of a list, as tall as its lines: the title alone, with a detail under it, or with a line over it too. Text wraps and the row grows. With `onSelect` the whole row is the button; a chevron says it opens another screen, and `opens={false}` drops it for a row that acts at once. `current` marks the place being shown; one choice of several is a `ChoiceRow`.

## Props

`ListRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `overline` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A short line over the title: where it is from, whose it is. |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | An icon, an `Avatar` or a number before the text. |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A value or a state after the text, before the chevron; a control when the row itself is no button. |
| `current` | `boolean` | `false` |  |
| `opens` | `boolean` | `true` |  |
| `onSelect` | `() => void` |  |  |

## Parts

### RowBody

The leading mark and the lines of text of a row. `RowBody` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `overline` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A short line over the title: where it is from, whose it is. |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | An icon, an `Avatar` or a number before the text. |

## Helpers

- `RowText`: What every row of a list can say.
- `rowFrame`: The classes of a row's frame, as tall as its lines.

## Preview

- **Lines**: One, two and three lines; with a mark, a value; the current one; one that acts at once.

## In a design

```js
const { ListRow, RowBody } = window.Allied;
```
