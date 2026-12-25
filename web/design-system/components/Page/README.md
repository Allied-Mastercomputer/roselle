# Page

A route's content column, centred. `width` is a measure of the tokens: `narrow` for one subject beside a side column, `page` for lists and tables, `wide` for maps, `chat` and `reader` for text.

## Props

`Page` takes the props below and the attributes of `<div>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `width` | `"page" \| "full" \| "narrow" \| "wide" \| "chat" \| "reader"` | `"full"` |  |

## Parts

### PageHeader

A page's title and the line under it, with the page's actions (`children`) at the end of the row. `PageHeader` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `large` | `boolean` | `false` | The larger title of a page that opens a whole area (a map, a list of everything). |
| `children` | `React.ReactNode` |  |  |

## Preview

- **Full**
- **Chat Width**
- **Reader Width**

## In a design

```js
const { Page, PageHeader } = window.Allied;
```
