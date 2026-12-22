# ToolCall

One tool the assistant used, as a row that opens: the state, the tool's name in the code face, a one-line summary (the path, the query) and how long it took. Opened, it shows its `ToolSection`s.

## Props

`ToolCall` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` (required) | `string` |  |  |
| `status` (required) | `RunStatus` |  |  |
| `summary` | `string` |  |  |
| `duration` | `string` |  |  |
| `defaultOpen` | `boolean` | `false` |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

## Parts

### ToolSection

A labelled part of an opened tool call: what went in, what came out. `ToolSection` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Run**: A run of tools in each state; the last is open.

## In a design

```js
const { ToolCall, ToolSection } = window.Allied;
```
