# SelectRow

A setting with its current value; a tap opens the choices in a `BottomSheet`. The web opens a `Select` instead.

## Props

`SelectRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `ReactNode` |  |  |
| `value` (required) | `ReactNode` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `onOpen` (required) | `() => void` |  |  |

## Preview

- **Values**: Settings with their values.

## In a design

```js
const { SelectRow } = window.Allied;
```
