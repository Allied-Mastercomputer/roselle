# JsonView

A JSON value as a tree that opens and closes, in the syntax colours: levels above `openDepth` start open (1 opens only the top level). Text stays selectable.

## Props

`JsonView` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` (required) | `Json` |  |  |
| `openDepth` | `number` | `1` |  |
| `label` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Preview

- **Top Level Open**
- **All Open**

## In a design

```js
const { JsonView } = window.Allied;
```
