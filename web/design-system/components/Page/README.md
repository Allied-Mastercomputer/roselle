# Page

A route's content column; `width` takes the chat or reader measure from the tokens.

## Props

`Page` takes the props below and the attributes of `<div>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `width` | `"full" \| "chat" \| "reader"` | `"full"` |  |

## Parts

### PageHeader

A page's title and the line under it. `PageHeader` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `description` (required) | `string` |  |  |
| `children` | `React.ReactNode` |  |  |

## Preview

- **Full**
- **Chat Width**
- **Reader Width**

## In a design

```js
const { Page, PageHeader } = window.Allied;
```
