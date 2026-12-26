# ConfirmSheet

Asks before something that spends or cannot be undone: what will happen, then the two answers. The button names the act, never "OK"; `destructive` marks one that removes. A step that can be undone does not ask: it happens, and a `MobileToast` offers the way back.

## Props

`ConfirmSheet` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` (required) | `boolean` |  |  |
| `title` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `confirmLabel` (required) | `string` |  |  |
| `cancelLabel` (required) | `string` |  |  |
| `destructive` | `boolean` | `false` |  |
| `onConfirm` (required) | `() => void` |  |  |
| `onCancel` (required) | `() => void` |  |  |
| `children` | `React.ReactNode` |  | What else to know: the cost, the time, what stays. |

## Preview

- **Asking**: One that spends, and one that removes.

## In a design

```js
const { ConfirmSheet } = window.Allied;
```
