# PlacePicker

Where something stands in the picture, picked on a small screen of nine places.

## Props

`PlacePicker` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What is being placed, for assistive technology. |
| `names` (required) | `Readonly<Record<"left" \| "right" \| "top" \| "bottom" \| "top-left" \| "top-right" \| "middle" \| "bottom-left" \| "bottom-right", string>>` |  | The places by name, for assistive technology and the tooltips. |
| `value` (required) | `"left" \| "right" \| "top" \| "bottom" \| "top-left" \| "top-right" \| "middle" \| "bottom-left" \| "bottom-right"` |  |  |
| `onValueChange` (required) | `(value: Place) => void` |  |  |

## Helpers

- `Place`: One of the nine places of a picture.

## Preview

- **Default**: Nine places on a small screen.

## In a design

```js
const { PlacePicker } = window.Allied;
```
