# Message

One turn of a conversation. The person's words sit in a raised bubble on the right; the assistant's answer runs the full width with no frame (`sender` names who wrote it). `actions` (copy, edit, retry) follow in a quiet row, under the person's words only while they are pointed at.

## Props

`Message` takes the props below and the attributes of `<div>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `sender` (required) | `"user" \| "assistant"` |  |  |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Parts

### Conversation

A column of messages at the chat measure, centred in its pane. `Conversation` takes the attributes of `<div>`.

## Preview

- **Exchange**: A question in a bubble, the answer full width with its quiet actions.

## In a design

```js
const { Message, Conversation } = window.Allied;
```
