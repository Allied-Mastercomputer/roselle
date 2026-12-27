# ChoiceTile

One of two or three answers to the first question of a window, large enough to be read at a glance: an icon, a name and a `detail`. `wide` puts the icon before the words, for a second question that weighs less.

## Props

`ChoiceTile` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `detail` | `string` |  |  |
| `selected` (required) | `boolean` |  |  |
| `wide` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` |  |
| `onSelect` (required) | `() => void` |  |  |

## Preview

- **Tall**: The first question of a window.
- **Wide**: A second question, which weighs less.

## In a design

```js
const { ChoiceTile } = window.Allied;
```
