# Gauge

A share from 0 to 100 as a ring with a gap at the top. `tone` colours it; `auto` goes from danger through warning to success as the share grows. `showValue` prints the number inside (not at the small size); `label` names the share for assistive technology.

## Props

`Gauge` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"default" \| "sm" \| "lg"` | `"default"` |  |
| `value` (required) | `number` |  |  |
| `label` (required) | `string` |  |  |
| `tone` | `"accent" \| "success" \| "danger" \| "warning" \| "auto"` | `"auto"` |  |
| `showValue` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Preview

- **Sizes**: Three sizes; the colour follows the share.
- **Accent**: A fixed tone.

## In a design

```js
const { Gauge } = window.Allied;
```
