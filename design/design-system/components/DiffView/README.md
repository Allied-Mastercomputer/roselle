# DiffView

The change to one file: a header with its path (the old path first when it moved) and the count of added and removed lines, then the lines, unified or split, with the changed words marked and unchanged stretches folded into rows that open, or, with `hunkHeaders`, each hunk under its `@@` line as git prints it. Only the lines in sight are drawn; give the view a height. `before` is empty for a new file, `after` for a deleted one.

## Props

`DiffView` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `path` (required) | `string` |  |  |
| `previousPath` | `string` |  |  |
| `before` (required) | `string` |  |  |
| `after` (required) | `string` |  |  |
| `layout` | `DiffLayout` | `"unified"` |  |
| `hunkHeaders` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Parts

### LineCounts

How many lines a change added and removed, in the success and danger colours: "+12 −3". `LineCounts` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `added` (required) | `number` |  |  |
| `removed` (required) | `number` |  |  |
| `className` | `string` |  |  |

## Helpers

- `DiffLayout`: How a diff lays out its two versions: one column with removed lines above added ones, or side by side.

## Preview

- **Unified**: One column: removed lines above the added ones, changed words marked, unchanged stretches folded.
- **Split**: The two versions side by side.
- **Hunk Headers**: Each hunk under its `@@` line, as git prints it, instead of folded rows.
- **Moved**: A file that moved shows its old path first.
- **New File**: A new file: every line added.
- **Counts**: The counts on their own, as a file row shows them.

## In a design

```js
const { DiffView, LineCounts } = window.Allied;
```
