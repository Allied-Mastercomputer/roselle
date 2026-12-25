# Tree

A tree of files or outline headings; each level is indented along a guide line.

## Props

`Tree` takes the attributes of `<ul>`.

## Parts

### TreeItem

One node: with `children` it is a folder that opens and closes, without it a leaf. `mono` sets file names in the code face; `active` marks the one open in the editor; `trailing` holds a count or a change mark. `TreeItem` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `icon` | `LucideIcon` |  |  |
| `active` | `boolean` | `false` |  |
| `mono` | `boolean` | `false` |  |
| `defaultOpen` | `boolean` | `false` |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `onSelect` | `() => void` |  |  |
| `children` | `React.ReactNode` |  |  |

## Preview

- **Files**: A file tree: folders open along a guide line, file names in the code face.
- **Outline**: A document outline: headings in the text face.

## In a design

```js
const { Tree, TreeItem } = window.Allied;
```
