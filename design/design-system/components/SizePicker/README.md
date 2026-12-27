# SizePicker

One size of a few, each shown as it is: a line as thick as it draws, or a letter that grows. It stands in a `Toolbar`.

## Props

`SizePicker` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the size is of, for assistive technology. |
| `options` (required) | `readonly SizeOption[]` |  |  |
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |

## Helpers

- `SizeOption`: One thickness of a line, or one size of words.

## Preview

- **Line**: Of a line.
- **Words**: Of words.

## In a design

```js
const { SizePicker } = window.Allied;
```
