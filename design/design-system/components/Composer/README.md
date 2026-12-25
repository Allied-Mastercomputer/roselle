# Composer

Where a message is written: a raised field that grows with its text, tools on the left of its bottom row and the send button on the right. Enter sends, Shift+Enter breaks the line. While `busy` with nothing written, the send button stops the answer instead. `options` opens a list over the field, moved with the arrow keys; `attachments` are the chips of what goes along, and `ready` lets them be sent without text.

## Props

`Composer` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string, caret: number) => void` |  | Takes the new text and where the caret stands in it. |
| `onSubmit` (required) | `(value: string) => void` |  |  |
| `onStop` | `() => void` |  |  |
| `onPaste` | `(event: ClipboardEvent<HTMLTextAreaElement>) => void` |  |  |
| `busy` | `boolean` | `false` |  |
| `ready` | `boolean` | `false` |  |
| `placeholder` (required) | `string` |  |  |
| `sendLabel` (required) | `string` |  |  |
| `stopLabel` (required) | `string` |  |  |
| `options` | `ComposerOptions` |  |  |
| `attachments` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `tools` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `className` | `string` |  |  |

## Helpers

- `ComposerOption`: One completion of what is being written: its text and a line about it.
- `ComposerOptions`: The completions offered while something is written (commands, mentions).

## Preview

- **Empty**
- **Written**
- **Busy**: While the answer arrives, the send button stops it.

## In a design

```js
const { Composer } = window.Allied;
```
