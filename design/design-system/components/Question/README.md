# Question

A question that has to be answered before anything goes on, as a small window of its own or over the one it is about: what would happen, in `detail`, and the answers, the safe one first and the act last.

## Props

`Question` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `tone` | `"neutral" \| "warning" \| "danger"` | `"neutral"` |  |
| `title` (required) | `string` |  |  |
| `detail` (required) | `string` |  |  |
| `children` | `React.ReactNode` |  | Something to set with the answer, such as a `Checkbox` that stops the question from being asked again. |
| `actions` (required) | `ReactNode` |  |  |

## Preview

- **Danger**: Before something is lost.
- **Warning**: Before something is missed.

## In a design

```js
const { Question } = window.Allied;
```
