# Markdown

Markdown from the model, CJK aware. Fenced code is drawn by `CodeBlock` (a fence's meta may give `title="file.ts"` and `{2,5-7}` for marked lines) and inline code by `InlineCode`, so an answer's code looks like every other code block. `streaming` renders unfinished blocks (an open code fence, half a table) as they will end up, so text does not jump while it arrives; `copyLabel` names the copy button of each block.

## Props

`Markdown` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` (required) | `string` |  |  |
| `streaming` | `boolean` | `false` |  |
| `copyLabel` | `string` | `"Copy code"` |  |
| `className` | `string` |  |  |

## Preview

- **Static**
- **Streaming**

## In a design

```js
const { Markdown } = window.Allied;
```
