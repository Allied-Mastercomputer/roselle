# NumberField

A number that is typed, moved by one `step` at its sides, or picked from the usual ones in `presets`. What is typed counts on Enter or when the field is left, brought inside the range; what is no number is taken back. The arrow keys up and down move it by a step, or ten with Shift.

## Props

`NumberField` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the number is, for assistive technology and its tooltip. |
| `value` (required) | `number` |  |  |
| `min` (required) | `number` |  |  |
| `max` (required) | `number` |  |  |
| `step` | `number` | `1` |  |
| `unit` | `string` |  |  |
| `presets` | `readonly number[]` | `[]` |  |
| `plain` | `boolean` | `false` | Only the number, without the buttons at its sides, where several stand together. |
| `lessLabel` | `string` | `"Less"` |  |
| `moreLabel` | `string` | `"More"` |  |
| `presetsLabel` | `string` | `"Usual ones"` |  |
| `onValueChange` (required) | `(value: number) => void` |  |  |

## Preview

- **Presets**: Typed, stepped, or one of the usual.
- **Plain**: Four that belong together, without their buttons.

## In a design

```js
const { NumberField } = window.Allied;
```
