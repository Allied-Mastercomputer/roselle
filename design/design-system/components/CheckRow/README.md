# CheckRow

One of a list where several can be picked: the whole row turns the box at its end.

## Props

`CheckRow` takes the props below: `defaultChecked`, `checked`, `onCheckedChange`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `React.ReactNode` |  |  |
| `overline` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<React.ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A short line over the title: where it is from, whose it is. |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<React.ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<React.ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | An icon, an `Avatar` or a number before the text. |

## Preview

- **Several**: A list where several can be picked.

## In a design

```js
const { CheckRow } = window.Allied;
```
