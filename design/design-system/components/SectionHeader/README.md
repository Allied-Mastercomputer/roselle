# SectionHeader

A section's heading in the label style, with an optional icon and an action or link at its end.

## Props

`SectionHeader` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `icon` | `LucideIcon` |  |  |
| `id` | `string` |  | The heading's id, for the section's `aria-labelledby`. |
| `children` | `React.ReactNode` |  |  |

## Parts

### SectionTitle

The heading of a page's main part: its title, a line of facts beside it and a link (`children`) at the end. `SectionTitle` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  |  |

## Preview

- **With Icon**
- **Plain**

## In a design

```js
const { SectionHeader, SectionTitle } = window.Allied;
```
