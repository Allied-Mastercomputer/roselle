# CodeBlock

A block of code with a header: the file name or language on the left and a copy button on the right (`copyLabel` names it for assistive technology).

## Props

`CodeBlock` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `code` (required) | `string` |  |  |
| `title` | `string` |  |  |
| `copyLabel` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Parts

### InlineCode

Code inside a sentence: a name, a path, a command. `InlineCode` takes the attributes of `<code>`.

## Preview

- **With Title**
- **Inline**: Code inside a sentence.

## In a design

```js
const { CodeBlock, InlineCode } = window.Allied;
```
