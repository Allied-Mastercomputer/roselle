# CopyButton

A small button that copies `text` and shows a tick for a moment; `label` names it for assistive technology and `copiedLabel` is read out once the text is copied.

## Props

`CopyButton` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` (required) | `string` |  |  |
| `label` (required) | `string` |  |  |
| `copiedLabel` | `string` | `label` |  |
| `className` | `string` |  |  |

## Preview

- **Beside AValue**: Beside a value it copies.

## In a design

```js
const { CopyButton } = window.Allied;
```
