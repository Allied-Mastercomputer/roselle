# Field

One control with its label above, a description under it and, when `error` is set, the error in its place. The single child (an input, a select trigger, a textarea) gets the id, `aria-describedby` and `aria-invalid`.

## Props

`Field` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `error` | `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

## Preview

- **States**: A label, the control and a line of help; an error takes the help's place.

## In a design

```js
const { Field } = window.Allied;
```
