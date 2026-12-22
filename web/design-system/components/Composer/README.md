# Composer

Where a message is written: a raised field that grows with its text, tools on the left of its bottom row and the send button on the right. Enter sends, Shift+Enter breaks the line. While `busy`, the send button stops the answer instead.

## Props

`Composer` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |
| `onSubmit` (required) | `(value: string) => void` |  |  |
| `onStop` | `() => void` |  |  |
| `busy` | `boolean` | `false` |  |
| `placeholder` (required) | `string` |  |  |
| `sendLabel` (required) | `string` |  |  |
| `stopLabel` (required) | `string` |  |  |
| `tools` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `className` | `string` |  |  |

## Preview

- **Empty**
- **Written**
- **Busy**: While the answer arrives, the send button stops it.

## In a design

```js
const { Composer } = window.Allied;
```
