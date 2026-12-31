# ActionRing

Up to eight actions on a band around the pointer, each in a direction of its own, so the hand learns them: a flick and let go, or a press. The direction alone counts, not how far the pointer goes. The middle is a mirror: it shows what the action pointed at is about to take, and with nothing pointed at it is the one act that is always there. The words stand outside, always in the same place. Near an `edge` of the screen it is half a ring. Each action carries its number: that key chooses it at once, with no pointer; the arrow keys go round, Enter chooses.

## Props

`ActionRing` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The ring's name for assistive technology. |
| `actions` (required) | `readonly RingAction[]` |  |  |
| `centre` (required) | `Pick<RingAction, "label" \| "icon" \| "detail">` |  |  |
| `edge` | `RingEdge` |  |  |
| `follows` | `boolean` | `true` | The pointer chooses by its direction wherever it is; off in a ring that is part of a page, where only a press counts. |
| `value` (required) | `string \| undefined` |  | The action pointed at; none is the middle. |
| `onValueChange` (required) | `(value: string \| undefined) => void` |  |  |
| `onSelect` (required) | `(value: string \| undefined) => void` |  | An action is chosen; none is the middle. |
| `onClose` | `() => void` |  | Escape, or whatever else puts it away with nothing chosen. |

## Helpers

- `RingEdge`: The edge of the screen half a ring stands on; it opens away from it.
- `RingAction`: 
- `ringActionAt`: The action that lies in the direction of a pointer `x` and `y` away from the centre, however far it is; nothing while the pointer has hardly moved.

## Preview

- **Default**: Around the pointer, with one of them pointed at.
- **Half**: On an edge of the screen, where a whole ring has no room.

## In a design

```js
const { ActionRing } = window.Allied;
```
