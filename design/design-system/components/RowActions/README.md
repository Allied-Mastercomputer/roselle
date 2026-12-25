# RowActions

A row with up to three actions behind its end, shown by swiping it aside. A swipe is a shortcut that nothing on the screen announces, so each action also stands on the screen the row opens.

## Props

`RowActions` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `actions` (required) | `readonly RowAction[]` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Helpers

- `RowAction`: One action behind a row.

## Preview

- **Swipe**: Swipe a row aside for its actions.

## In a design

```js
const { RowActions } = window.Allied;
```
