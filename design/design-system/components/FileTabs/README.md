# FileTabs

The open files of a pane as a row of tabs over the view: each shows its file name (the whole path in its title) and a close button when `onClose` is given. The chosen tab sits on the view's ground and is scrolled into sight along the row when it overflows (the row alone scrolls, never the page); arrow keys, Home and End move between tabs. `label` names the row and `closeLabel` each close button, with `{name}` for the file name.

## Props

`FileTabs` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tabs` (required) | `readonly FileTab[]` |  |  |
| `active` (required) | `string \| undefined` |  |  |
| `onSelect` (required) | `(id: string) => void` |  |  |
| `onClose` | `(id: string) => void` |  |  |
| `label` (required) | `string` |  |  |
| `closeLabel` | `string` | `"Close {name}"` |  |
| `className` | `string` |  |  |

## Helpers

- `FileTab`: One open file: `id` keys it, `path` names it, `changed` marks a file the agent changed since it was opened.

## Preview

- **Open**: Open files over the pane: click to choose, arrow keys to move, × to close.
- **Fixed**: Without `onClose` the tabs only choose.

## In a design

```js
const { FileTabs } = window.Allied;
```
