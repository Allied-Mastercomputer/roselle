# TerminalOutput

What a command printed, in the code face on the sunken ground, with its ANSI colours drawn from the theme's terminal palette. `label` names the block for assistive technology.

## Props

`TerminalOutput` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` (required) | `string` |  |  |
| `label` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Parts

### TerminalPalette

The sixteen colours of the theme's terminal palette as swatches, named for reference pages. `TerminalPalette` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

## Helpers

- `parseAnsi`: Splits text with SGR escape sequences into styled runs; every other escape sequence is dropped.

## Preview

- **Build Log**: Build output with its colours.
- **Palette**: The sixteen colours of the current theme.

## In a design

```js
const { TerminalOutput, TerminalPalette } = window.Allied;
```
