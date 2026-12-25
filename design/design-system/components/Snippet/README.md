# Snippet

A command to copy and run: one line or a few, each after a prompt sign unless `prompt` is off, with a copy button that copies the commands without their prompts.

## Props

`Snippet` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` (required) | `string \| readonly string[]` |  |  |
| `prompt` | `boolean` | `true` |  |
| `copyLabel` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Preview

- **Command**
- **Lines**: Several commands; the copy button copies them without their prompts.
- **No Prompt**

## In a design

```js
const { Snippet } = window.Allied;
```
