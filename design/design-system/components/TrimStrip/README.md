# TrimStrip

A recording laid out as a strip of its frames (`media`), with a handle at each end that cuts it: what falls outside the two is dimmed. The arrow keys move a handle by one `step`.

## Props

`TrimStrip` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `media` (required) | `ReactNode` |  |  |
| `max` (required) | `number` |  | The length of the recording, in the unit of `value`. |
| `step` | `number` | `1` |  |
| `marks` | `readonly { readonly at: number; readonly label: string; }[]` | `[]` | Moments that were marked while it was recorded, each with its name as a tooltip. |
| `value` (required) | `readonly [number, number]` |  | Where the kept part starts and ends. |
| `startLabel` (required) | `string` |  | The names of the two handles, for assistive technology. |
| `endLabel` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: [number, number]) => void` |  |  |

## Preview

- **Cut**: Cut at both ends.

## In a design

```js
const { TrimStrip } = window.Allied;
```
