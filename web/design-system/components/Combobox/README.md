# Combobox

A field that opens a filtered list and picks one option. The closed field shows the picked option, or `placeholder`; a clear button (`clearLabel`) empties it.

## Props

`Combobox` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` (required) | `readonly ComboboxOption[]` |  |  |
| `value` (required) | `string \| undefined` |  |  |
| `onValueChange` (required) | `(value: string \| undefined) => void` |  |  |
| `placeholder` (required) | `string` |  |  |
| `searchPlaceholder` (required) | `string` |  |  |
| `emptyLabel` (required) | `string` |  |  |
| `clearLabel` (required) | `string` |  |  |
| `disabled` | `boolean` | `false` |  |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` |  |
| `className` | `string` |  |  |

## Parts

### MultiSelect

A field that picks several options: each picked one shows as a chip with a remove button (`removeLabel` names it, `{label}` standing for the option), and the list stays open while you pick. `MultiSelect` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` (required) | `readonly ComboboxOption[]` |  |  |
| `value` (required) | `readonly string[]` |  |  |
| `onValueChange` (required) | `(value: string[]) => void` |  |  |
| `placeholder` (required) | `string` |  |  |
| `searchPlaceholder` (required) | `string` |  |  |
| `emptyLabel` (required) | `string` |  |  |
| `removeLabel` (required) | `string` |  |  |
| `disabled` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Helpers

- `ComboboxOption`: One choice of a combobox or a multi-select.

## Preview

- **Empty**
- **Picked**
- **Multiple Picked**

## In a design

```js
const { Combobox, MultiSelect } = window.Allied;
```
