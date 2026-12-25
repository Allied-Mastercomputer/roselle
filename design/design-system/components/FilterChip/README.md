# FilterChip

Narrows a list: on or off, several at once, with a check while on. It is drawn lower than a button and still answers a touch over the whole target height. For one choice of a few use `Segmented`.

## Props

`FilterChip` takes the props below and the attributes of `<button>` (except `type`, `onClick`, `className`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |
| `selected` (required) | `boolean` |  |  |
| `count` | `number` |  | How many rows it leaves. |
| `onSelectedChange` (required) | `(selected: boolean) => void` |  |  |

## Parts

### FilterChips

A line of chips that scrolls sideways when they do not fit; `label` names it for assistive technology. `FilterChips` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Line**: More chips than fit: the line scrolls.

## In a design

```js
const { FilterChip, FilterChips } = window.Allied;
```
