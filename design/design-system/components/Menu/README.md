# Menu

What can be done here, one `MenuItem` under the other: the menu of a right click, of the app's mark in the tray, or of a tool that holds more. The app opens it at the pointer or beside the tool, and shuts it.

## Props

`Menu` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### MenuTitle

The name of the items under it. `MenuTitle` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

### MenuSeparator

The line between two groups of a menu. `MenuSeparator` takes no props.

### MenuItem

One line of a `Menu`. `checked` makes it a choice that is on or off; `danger` marks one that takes something away. `MenuItem` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `label` (required) | `string` |  |  |
| `detail` | `string` |  | What it is set to, or why it cannot be used now. |
| `keys` | `readonly string[]` | `[]` |  |
| `checked` | `boolean` |  |  |
| `danger` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` |  |
| `onSelect` (required) | `() => void` |  |  |

## Preview

- **Actions**: What a right click offers.
- **Choices**: One of a few under a title.

## In a design

```js
const { Menu, MenuTitle, MenuSeparator, MenuItem } = window.Allied;
```
