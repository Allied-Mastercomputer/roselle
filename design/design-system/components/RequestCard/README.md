# RequestCard

What the agent waits for, in the composer's place: a permission or a question. The `title`, what it is about (`children`) and the answers (`actions`), which a phone stacks at full width; `onClose` puts it off without answering.

## Props

`RequestCard` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `actions` (required) | `ReactNode` |  |  |
| `closeLabel` (required) | `string` |  |  |
| `onClose` (required) | `() => void` |  |  |
| `children` | `React.ReactNode` |  |  |

## Preview

- **Permission**: A permission the agent waits for.

## In a design

```js
const { RequestCard } = window.Allied;
```
