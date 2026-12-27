# LayoutPicker

One way of a few to arrange things, each shown as a small sheet of what it does.

## Props

`LayoutPicker` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What is arranged, for assistive technology. |
| `options` (required) | `readonly LayoutOption[]` |  |  |
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |

## Helpers

- `LayoutOption`: One way several things stand on a sheet.

## Preview

- **Pictures**: Three pictures on a sheet.

## In a design

```js
const { LayoutPicker } = window.Allied;
```
