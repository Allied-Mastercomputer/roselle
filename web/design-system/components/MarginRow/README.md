# MarginRow

One line and its `margin`; `marked` puts the waiting colour on the line between them.

## Props

`MarginRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `id` | `string` |  |  |
| `margin` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `marked` | `boolean` | `false` |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### MarginRows

Lines of a text with a margin beside each, split by hairlines: what a line says, and what it rests on. `MarginRows` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Lines**: Two lines with what each rests on beside them; the margin of the second waits for a look.

## In a design

```js
const { MarginRow, MarginRows } = window.Allied;
```
