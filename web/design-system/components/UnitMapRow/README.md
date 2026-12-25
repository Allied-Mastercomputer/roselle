# UnitMapRow

One stretch of a work: its name and a line about it, a square for each unit, and how far it is at the end.

## Props

`UnitMapRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `units` (required) | `readonly MapUnit[]` |  |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Parts

### UnitMapLegend

What the squares of a map mean, in one line. `UnitMapLegend` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` (required) | `readonly { readonly state: UnitState; readonly label: string; }[]` |  |  |

## Helpers

- `UnitState`: How far one unit of a work (a chapter, a page) has come.
- `MapUnit`: One unit on the map; `flagged` puts a warning dot on it.

## Preview

- **Units**: One stretch of a work with a unit in each state, and what the squares mean.

## In a design

```js
const { UnitMapRow, UnitMapLegend } = window.Allied;
```
