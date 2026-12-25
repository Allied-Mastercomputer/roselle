# PageLayout

A page inside the shell's panel: its content, a list to pick from on the left (`list`) and what stands beside the content on the right (`aside`), split by hairlines. Each column scrolls alone; when the panel is narrow the columns stack in that order and the page scrolls as one.

## Props

`PageLayout` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `list` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `listLabel` | `string` |  | The list's name for assistive technology. |
| `aside` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `asideLabel` | `string` |  | The side column's name for assistive technology. |
| `width` | `"page" \| "full" \| "narrow" \| "wide" \| "chat" \| "reader"` | `"narrow"` |  |
| `className` | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### PickItem

One thing to pick in a page's list column: the one shown is raised. Its single child is the link. `PickItem` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `active` (required) | `boolean` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

### PickTitle

The title over a part of a page's list column. `PickTitle` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

### AsideSection

One block of a side column: a small capital title, with an action at its end, and what it holds. `AsideSection` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

### AsideFact

One fact of a side column: its name on the left, its value on the right. `AsideFact` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `ReactNode` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Columns**: A page with a list to pick from and a side column; on a narrow panel the columns stack.

## In a design

```js
const { PageLayout, PickItem, PickTitle, AsideSection, AsideFact } = window.Allied;
```
