# TrimStrip

A recording laid out as a strip of its frames (`media`), with a handle at each end that cuts it. The handles stand outside the part that is kept, so that their inner edges are where it is cut and no frame of it is covered; what falls outside is dimmed. The arrow keys move a handle by one `step`, or ten with Shift. It tells where the pointer has a handle and whether Alt is held (`free`); the app answers with the `value`, which may hold at something near, and with the `guide`: the time where the handle is, and whether it is `caught`.

## Props

`TrimStrip` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `media` (required) | `ReactNode` |  |  |
| `max` (required) | `number` |  | The length of the recording, in the unit of `value`. |
| `step` | `number` | `1` |  |
| `marks` | `readonly { readonly at: number; readonly label: string; }[]` | `[]` | Moments that were marked while it was recorded, each with its name as a tooltip. |
| `value` (required) | `readonly [number, number]` |  | Where the kept part starts and ends. |
| `guide` | `{ readonly at: number; readonly label: string; readonly caught?: boolean; }` |  |  |
| `startLabel` (required) | `string` |  | The names of the two handles, for assistive technology. |
| `endLabel` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: [number, number], free: boolean) => void` |  |  |
| `onValueEnd` | `() => void` |  | The handle was let go. |

## Preview

- **Cut**: Cut at both ends.

## In a design

```js
const { TrimStrip } = window.Allied;
```
