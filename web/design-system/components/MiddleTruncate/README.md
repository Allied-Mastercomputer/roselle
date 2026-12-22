# MiddleTruncate

Text that is cut in the middle when it does not fit, so both ends stay readable: branch names, paths, ids. `keep` is how many characters of the end always show; the full text is in the title.

## Props

`MiddleTruncate` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` (required) | `string` |  |  |
| `keep` | `number` |  |  |
| `mono` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Preview

- **In ANarrow Column**: Both ends stay readable when the column is narrow.

## In a design

```js
const { MiddleTruncate } = window.Allied;
```
