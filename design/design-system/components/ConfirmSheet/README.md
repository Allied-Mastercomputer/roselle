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
| `centred` | `boolean` | `false` | Sets the question and what will happen in the middle. |
| `confirmIcon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `confirmVariant` | `"default" \| "warning" \| "link" \| "accent" \| "secondary" \| "outline" \| "ghost" \| "destructive" \| "danger-solid"` | `"default"` | How the act is drawn, unless it is `destructive`. |
| `cancelVariant` | `"default" \| "warning" \| "link" \| "accent" \| "secondary" \| "outline" \| "ghost" \| "destructive" \| "danger-solid"` | `"ghost"` |  |
| `onConfirm` (required) | `() => void` |  |  |
| `onCancel` (required) | `() => void` |  |  |
| `children` | `React.ReactNode` |  | What else to know: the cost, the time, what stays. |

## Preview

- **Asking**: One that spends, and one that removes.

## In a design

```js
const { ConfirmSheet } = window.Allied;
```
