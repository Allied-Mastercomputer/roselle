# OrderList

Things in an order of the person's own: drag one by its row, or move the chosen one with Alt and an arrow key. The cross takes one out, and shows on the row pointed at.

## Props

`OrderList` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `items` (required) | `readonly OrderItem[]` |  |  |
| `numbered` | `boolean` | `false` | Each shows its place, for when a number key stands for it. |
| `value` (required) | `string \| undefined` |  | The one chosen. |
| `onValueChange` (required) | `(value: string) => void` |  |  |
| `onOrderChange` (required) | `(values: readonly string[]) => void` |  | The values in their new order. |
| `removeLabel` (required) | `(label: string) => string` |  |  |
| `onRemove` | `(value: string) => void` |  | Takes one out; without it the list keeps all it has. |

## Helpers

- `OrderItem`: 
- `moved`: Puts the item at `from` where `to` is.

## Preview

- **Default**: One is chosen; drag a row to move it.

## In a design

```js
const { OrderList } = window.Allied;
```
