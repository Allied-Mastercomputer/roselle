# Entity

One thing in a list (a project, a source, a person): `leading` (an avatar or icon), a `title` and a line under it on the left, and `trailing` (a time, a status, actions) on the right. `loading` shows its shape before the data comes.

## Props

`Entity` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `title` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `loading` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Parts

### EntityList

Entities one under the other, split by hairlines. `EntityList` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Sources**

## In a design

```js
const { Entity, EntityList } = window.Allied;
```
