# Banner

A state of the whole screen under its top bar while it lasts: the connection is lost, an update waits, a chat is archived.

## Props

`Banner` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tone` | `"warning" \| "danger" \| "info"` | `"info"` |  |
| `icon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **Tones**: Reconnecting, out of reach, and an update.

## In a design

```js
const { Banner } = window.Allied;
```
