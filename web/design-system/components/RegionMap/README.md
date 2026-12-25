# RegionMap

A map of what a workspace holds, each part a region; the parts come largest first.

## Props

`RegionMap` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### Region

One region: its `title`, a line under it, a mark at the end of the row, what lies in it (`children`) and at its foot how much of it is covered (`share` from 0 to 1, worded by `shareLabel`). `index` is its place in the map; `empty` draws a part nothing has been written about. `Region` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `index` (required) | `number` |  |  |
| `title` (required) | `ReactNode` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `mark` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `share` | `number` |  |  |
| `shareLabel` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `empty` | `boolean` | `false` |  |
| `children` | `React.ReactNode` |  |  |

### RegionDot

The mark of a region where it is named outside the map, in the colour `index` gives it there. `RegionDot` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `index` (required) | `number` |  |  |

### RegionItem

One thing in a region: its name, and a count at the end. `RegionItem` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **Parts**: A map of three parts, the last one with nothing written about it, and the marks that name them elsewhere.

## In a design

```js
const { RegionMap, Region, RegionDot, RegionItem } = window.Allied;
```
