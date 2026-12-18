# Markdown

Markdown from the model, CJK aware. `streaming` renders unfinished blocks (an open code fence, half a table) as they will end up, so text does not jump while it arrives.

## Props

`Markdown` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` (required) | `string` |  |  |
| `streaming` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Preview

- **Static**
- **Streaming**

## In a design

```js
const { Markdown } = window.Allied;
```
