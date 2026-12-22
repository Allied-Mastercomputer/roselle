# CodeBlock

A block of code, coloured by the theme's syntax roles. A header with the file name, the language and a copy button shows when there is a `title`; without one the copy button appears over the block. Lines are numbered (from `startLine`) unless `lineNumbers` is off; `highlight`, `added` and `removed` mark lines by number, and a `diff` block marks its own + and − lines. A block longer than `collapseAfter` lines opens with a "show more" row.

## Props

`CodeBlock` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `code` (required) | `string` |  |  |
| `language` | `string` |  |  |
| `title` | `string` |  |  |
| `copyLabel` (required) | `string` |  |  |
| `lineNumbers` | `boolean` | `true` |  |
| `startLine` | `number` | `1` |  |
| `highlight` | `readonly number[]` | `[]` |  |
| `added` | `readonly number[]` | `[]` |  |
| `removed` | `readonly number[]` | `[]` |  |
| `collapseAfter` | `number` | `20` |  |
| `moreLabel` | `string` | `"Show {count} more lines"` |  |
| `lessLabel` | `string` | `"Show fewer lines"` |  |
| `className` | `string` |  |  |

## Parts

### InlineCode

Code inside a sentence: a name, a path, a command. `InlineCode` takes the attributes of `<code>`.

## Preview

- **With Title**
- **No Title**: Without a title the copy button shows over the block on hover.
- **Diff**: A diff marks its own added and removed lines.
- **Inline**: Code inside a sentence.

## In a design

```js
const { CodeBlock, InlineCode } = window.Allied;
```
