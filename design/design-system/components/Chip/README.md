# Chip

A small choice that is on or off by itself, such as what a recording takes with it; several stand in one row. Its icon comes first. For one choice of a few use `ChipGroup`, for one setting of a list a `Switch`.

## Props

`Chip` takes the props of radix-ui's `Toggle.Root`: `pressed`, `defaultPressed`, `onPressedChange`, `asChild`.

## Parts

### ChipGroup

One choice of a few, each a chip, for sets that are too uneven or too long for a `Segmented`. `ChipGroup` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The group's name for screen readers. |
| `value` (required) | `Value` |  |  |
| `options` (required) | `readonly { readonly value: Value; readonly label: string; }[]` |  |  |
| `onValueChange` (required) | `(value: Value) => void` |  |  |
| `className` | `string` |  |  |

## Preview

- **Toggles**: Each is on or off by itself.
- **Group**: One of a few.

## In a design

```js
const { Chip, ChipGroup } = window.Allied;
```
