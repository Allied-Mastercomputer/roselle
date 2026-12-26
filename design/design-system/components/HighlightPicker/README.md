# HighlightPicker

The highlight colours in a row, the one in use on a raised ground; a tap picks one, a tap on the one in use takes it off.

## Props

`HighlightPicker` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The group's name for assistive technology. |
| `names` (required) | `Readonly<Record<"yellow" \| "red" \| "green" \| "blue", string>>` |  | Each colour's name for assistive technology. |
| `value` | `"yellow" \| "red" \| "green" \| "blue"` |  |  |
| `onValueChange` (required) | `(value: HighlightColour \| undefined) => void` |  |  |
| `className` | `string` |  |  |

## Helpers

- `highlightColours`: The colours a reader marks a passage with.
- `HighlightColour`: A colour of a highlight.

## Preview

- **Picked**: The four colours, yellow in use.
- **On Mobile**: The same on a phone: a touch target high, with the phone's text.

## In a design

```js
const { HighlightPicker } = window.Allied;
```
