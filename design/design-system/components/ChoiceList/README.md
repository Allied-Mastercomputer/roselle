# ChoiceList

One choice of a few or of many, each a `ChoiceRow`, with a check on the picked one. It stands in a `BottomSheet` or on a screen of its own; the web shows a `Choicebox` or a `Select`.

## Props

`ChoiceList` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What is being chosen, for assistive technology. |
| `value` | `string` |  |  |
| `defaultValue` | `string` |  |  |
| `onValueChange` | `(value: string) => void` |  |  |
| `plain` | `boolean` | `false` | Runs the rows from edge to edge and not on a surface of their own. |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### ChoiceRow

One choice of a `ChoiceList`; a tap picks it. `ChoiceRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `overline` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A short line over the title: where it is from, whose it is. |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | An icon, an `Avatar` or a number before the text. |
| `value` (required) | `string` |  |  |
| `disabled` | `boolean` | `false` |  |

## Preview

- **One Of Few**: One choice, with a check on the picked one.

## In a design

```js
const { ChoiceList, ChoiceRow } = window.Allied;
```
