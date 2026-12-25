# Pagination

Links to the page before and the page after in a sequence (pages of a domain, steps of a guide). Leave a side out at either end rather than showing it disabled.

## Props

`Pagination` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `previous` | `Sibling` |  |  |
| `next` | `Sibling` |  |  |
| `previousLabel` (required) | `string` |  |  |
| `nextLabel` (required) | `string` |  |  |
| `label` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Preview

- **Both Sides**
- **First**: The first page: no previous side.

## In a design

```js
const { Pagination } = window.Allied;
```
