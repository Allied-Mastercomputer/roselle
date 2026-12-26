# StepRow

One step of a list that was recorded: its number, its words, which are edited in place, and a button that takes it out. The number picks the step, and so does going into its words.

## Props

`StepRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `index` (required) | `number` |  |  |
| `value` (required) | `string` |  |  |
| `selected` (required) | `boolean` |  |  |
| `fieldLabel` (required) | `string` |  | The names of the words, the number and the button, for assistive technology. |
| `selectLabel` (required) | `string` |  |  |
| `removeLabel` (required) | `string` |  |  |
| `onSelect` (required) | `() => void` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |
| `onRemove` (required) | `() => void` |  |  |

## Preview

- **Recorded**: Three steps, the last one picked.

## In a design

```js
const { StepRow } = window.Allied;
```
