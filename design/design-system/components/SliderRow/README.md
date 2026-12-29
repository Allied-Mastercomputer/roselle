# SliderRow

A value picked along a track, with its name before it and what it is now after it. With `automatic` the device can set it by itself; moving the slider takes it over.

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
| `automatic` | `{ readonly label: string; readonly on: boolean; readonly onChange: (on: boolean) => void; }` |  |  |
| `disabled` | `boolean` | `false` | It has no effect now, such as while what it belongs to is off. |
| `onValueChange` (required) | `(value: number) => void` |  |  |

## Preview

- **Default**: A sound level.
- **Automatic**: A value the device sets by itself until the slider is moved.

## In a design

```js
const { SliderRow } = window.Allied;
```
