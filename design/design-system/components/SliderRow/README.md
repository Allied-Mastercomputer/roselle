# SliderRow

A value picked along a track, with its name before it and what it is now after it.

## Props

`SliderRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `value` (required) | `number` |  |  |
| `min` | `number` | `0` |  |
| `max` | `number` | `100` |  |
| `step` | `number` | `1` |  |
| `shown` (required) | `string` |  | The value in words, as in "38 %". |
| `onValueChange` (required) | `(value: number) => void` |  |  |

## Preview

- **Default**: A sound level.

## In a design

```js
const { SliderRow } = window.Allied;
```
