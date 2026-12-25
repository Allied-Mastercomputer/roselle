# FileView

A file of the repository to read: a header with its path and a copy button, then its lines, numbered and coloured by the theme's syntax roles. Only the lines in sight are drawn, so a file of thousands of lines stays light; give the view a height (the pane it fills). `line` opens the view at a line (it shows near the top); `selected` marks a range of lines, such as the passage a statement cites; with `onSelect` the reader can pick a range by its line numbers.

## Props

`FileView` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `path` (required) | `string` |  |  |
| `contents` (required) | `string` |  |  |
| `line` | `number` |  |  |
| `selected` | `LineRange` |  |  |
| `onSelect` | `(range: LineRange \| undefined) => void` |  |  |
| `copyLabel` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Parts

### FilePath

A file's path in the code face: its folders quiet and cut first when space runs out, its name in full. `FilePath` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `path` (required) | `string` |  |  |
| `className` | `string` |  |  |

### ViewHeader

The header row of a file or diff view: an icon, the path, then whatever the view adds at the end. `ViewHeader` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `path` (required) | `ReactNode` |  |  |
| `children` | `React.ReactNode` |  |  |

## Helpers

- `LineRange`: A range of lines, both ends counted from 1 and included.

## Preview

- **Cited**: A file in the pane, with the lines a statement cites marked.
- **Pick Lines**: The reader picks lines by their numbers; the range shows below.
- **Long File**: Over five thousand lines: only the lines in sight are drawn.
- **At Line**: Opened at a line far down: it shows near the top, marked with the lines around it.
- **Plain Text**: A language the code blocks do not highlight shows as plain text.
- **Path**: A path on its own: the folders give way first.

## In a design

```js
const { FileView, FilePath, ViewHeader } = window.Allied;
```
