# ActionBar

The actions of a screen, held at the bottom in reach of the thumb: the main one on the right, up to two others or a short note on the left. `stacked` gives the main action the full width with the others under it.

## Props

`ActionBar` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  | The main action. |
| `others` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `note` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `stacked` | `boolean` | `false` |  |

## Preview

- **Layouts**: A note and one action, two others beside the main one, and the main one at full width.

## In a design

```js
const { ActionBar } = window.Allied;
```
