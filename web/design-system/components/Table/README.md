# Table

A data table that scrolls sideways on narrow screens.

## Props

`Table` takes the props below and the attributes of `<table>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `containerClassName` | `string` |  |  |

## Parts

### TableHeader

The table's header rows. `sticky` keeps them in view while the rows scroll; give the table a `containerClassName` with a height and `overflow-auto` so the container is what scrolls. `TableHeader` takes the props below and the attributes of `<thead>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `sticky` | `boolean` | `false` |  |

### TableBody

The table's body rows. `TableBody` takes the attributes of `<tbody>`.

### TableRow

A row. `TableRow` takes the attributes of `<tr>`.

### TableHead

A header cell. `TableHead` takes the attributes of `<th>`.

### TableCell

A cell. `TableCell` takes the attributes of `<td>`.

### TableSortHead

A header cell that sorts its column: `direction` is the current order of this column (undefined when another column sorts), and `onSort` asks for the next one. `TableSortHead` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `direction` (required) | `"ascending" \| "descending" \| undefined` |  |  |
| `onSort` (required) | `() => void` |  |  |
| `className` | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Chapters**
- **Sorted And Sticky**: A column that sorts, and a header that stays while the rows scroll.

## In a design

```js
const { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableSortHead } = window.Allied;
```
