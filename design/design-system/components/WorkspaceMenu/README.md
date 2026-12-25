# WorkspaceMenu

The list of workspaces the switch opens: a field to find one by name or place (`searchPlaceholder`), groups of rows (pinned, recent), `emptyLabel` when there is none to show, then actions (`children`) at the foot.

## Props

`WorkspaceMenu` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `groups` (required) | `readonly WorkspaceGroup[]` |  |  |
| `searchPlaceholder` | `string` |  |  |
| `emptyLabel` | `string` | `"Nothing found"` |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

## Helpers

- `WorkspaceEntry`: One workspace in the list: its name, where it lives, and a note (when it was opened, a warning).
- `WorkspaceGroup`: A titled part of the list: the pinned ones, the recent ones.

## Preview

- **Workspaces**: Workspaces to find by name or place, opened by a link or by the app's router.
- **From The Switch**: Opened from the sidebar's switch, which passes what the popover needs on to its button.
- **Empty**: No workspace yet: the actions are what is left.

## In a design

```js
const { WorkspaceMenu } = window.Allied;
```
