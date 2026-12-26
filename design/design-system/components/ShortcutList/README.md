# ShortcutList

Shortcuts that belong together under one title, one `ShortcutRow` each; `action` stands beside the title.

## Props

`ShortcutList` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### ShortcutRow

What can be done, and how: `keys` holds the ways to press it, each a list of keys held together, and `gesture` a way with the mouse, in words. A row with neither names something to know about, with a `detail` that tells what it does. `unset` says that it has no keys now, `warning` that its keys do not work. `ShortcutRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `detail` | `string` |  |  |
| `keys` | `readonly (readonly string[])[]` | `[]` |  |
| `gesture` | `string` |  |  |
| `unset` | `string` |  |  |
| `warning` | `string` |  |  |

## Preview

- **Shortcuts**: Keys, a second way, the mouse, keys that are not set and keys that do not work.
- **Features**: Something to know about, without keys.

## In a design

```js
const { ShortcutList, ShortcutRow } = window.Allied;
```
