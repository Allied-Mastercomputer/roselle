# FileTabs

The open files of a pane as a row of tabs over the view: each shows its file name (the whole path in its title) and a close button when `onClose` is given. The chosen tab sits on the view's ground and is scrolled into sight along the row when it overflows (the row alone scrolls, never the page); arrow keys, Home and End move between tabs. `label` names the row and `closeLabel` each close button, with `{name}` for the file name. `changedLabel` says in words what the dot of a changed file means. `end` stays at the end of the row while the tabs scroll, `crowd` stands before it only while they do not fit, such as a button that lists them all, and `onMenu` tells where a tab was pressed for its menu. With `onOrderChange` a tab is dragged to another place, which chooses it, or the chosen one moved with Alt and an arrow key; it is told the ids in their new order each time the tab passes another.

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
| `changedLabel` | `string` |  |  |
| `end` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `crowd` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `onMenu` | `(id: string, at: { readonly x: number; readonly y: number; }) => void` |  |  |
| `onOrderChange` | `(ids: readonly string[]) => void` |  |  |
| `className` | `string` |  |  |

## Helpers

- `FileTab`: One open file: `id` keys it, `path` names it, `changed` marks one that is not as it was opened. `icon` says what kind of file it is, and `note` what goes on with it, in a word or two, such as how far it is made.

## Preview

- **Open**: Open files over the pane: click to choose, arrow keys to move, × to close.
- **Order**: Drag a tab to another place, or move the chosen one with Alt and an arrow key. At an end of a full row it scrolls on.
- **Fixed**: Without `onClose` the tabs only choose.
- **Kinds**: Files of several kinds, what goes on with each, and a button that stays at the end of the row.

## In a design

```js
const { FileTabs } = window.Allied;
```
