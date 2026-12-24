# ChangeSummary

What a turn of the agent changed, at its end: a title (such as "Edited 2 files, ran 1 command") with the lines added and removed in all, then one row per file with its own counts. With `onOpen` each row is a button that opens the file's diff.

## Props

`ChangeSummary` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `files` (required) | `readonly ChangedFile[]` |  |  |
| `onOpen` | `(path: string) => void` |  |  |
| `className` | `string` |  |  |

## Helpers

- `ChangedFile`: One file a turn changed, with how many lines it added and removed.

## Preview

- **Turn**: The end of a turn: each row opens the file's diff.
- **Read Only**: Read only, without `onOpen`.

## In a design

```js
const { ChangeSummary } = window.Allied;
```
