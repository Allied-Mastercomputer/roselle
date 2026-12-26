# Markdown

Markdown from the model, CJK aware. Fenced code is drawn by `CodeBlock` (a fence's meta may give `title="file.ts"` and `{2,5-7}` for marked lines) and inline code by `InlineCode`, so an answer's code looks like every other code block. `streaming` renders unfinished blocks (an open code fence, half a table) as they will end up, so text does not jump while it arrives; `copyLabel` names the copy button of each block. `citations` draws the marks of an answer, such as the codes of its sources, as elements; code keeps its text. `links` lets the app draw the links that lead into itself.

## Props

`Markdown` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` (required) | `string` |  |  |
| `streaming` | `boolean` | `false` |  |
| `copyLabel` | `string` | `"Copy code"` |  |
| `citations` | `Citations` |  |  |
| `links` | `AppLinks` |  |  |
| `className` | `string` |  |  |

## Helpers

- `Citations`: The marks of an answer that stand for something else, such as the code of a source.
- `AppLinks`: The links of an answer that the app opens itself, such as a page of its own.

## Preview

- **Static**
- **Streaming**
- **Citations**: The codes of the sources become their numbers; one that is not known, and one in code, stay as they are.
- **Links**: The app draws the links into itself; a web address stays a link, an address nobody knows is plain words.

## In a design

```js
const { Markdown } = window.Allied;
```
