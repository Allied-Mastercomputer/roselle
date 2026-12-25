# ErrorCard

A failure that stops a whole area (an answer that could not be made, a scan that broke): the icon, the `title`, a line of what to do, and an `action` to try again.

## Props

`ErrorCard` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `children` | `React.ReactNode` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `className` | `string` |  |  |

## Preview

- **With Action**

## In a design

```js
const { ErrorCard } = window.Allied;
```
