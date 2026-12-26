# FloatingCard

A card that stands in a corner of the screen, over every window, for something just made: its picture, its name with a `detail`, and what can be done with it. It asks nothing and can be left alone; the app decides when it goes.

## Props

`FloatingCard` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `media` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | The picture; it takes the card's full width. |
| `title` (required) | `string` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  | A choice the card carries, above its actions. |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | Small buttons, the main one first. |
| `closeLabel` | `string` |  |  |
| `onClose` | `() => void` |  | Closes the card; without it the card stays until the app takes it away. |

## Preview

- **Just Made**: Something just made, with what can be done with it.

## In a design

```js
const { FloatingCard } = window.Allied;
```
