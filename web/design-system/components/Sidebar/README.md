# Sidebar

The app's navigation column, standing on the frame beside the floating panel.

## Props

`Sidebar` takes the attributes of `<nav>`.

## Parts

### SidebarHeader

The sidebar's top row: the app's mark and name, or a workspace switch. `SidebarHeader` takes the attributes of `<div>`.

### SidebarSection

A titled group of items; `action` sits at the end of the title row. `SidebarSection` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### SidebarItem

One place in the navigation: `active` marks the one shown, `trailing` holds a count or a shortcut. `asChild` renders its single child (a router link, an `<a href>`) with the item's look, the icon, label and trailing inside it. `action` (a menu) takes the end of the row while the item is pointed at or holds the focus. `SidebarItem` takes the props below and the attributes of `<button>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `LucideIcon` |  |  |
| `active` | `boolean` | `false` |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `asChild` | `boolean` | `false` |  |

### SidebarFooter

The bottom of the sidebar; its items go in a `SidebarSection`, so each row sits in a list. `SidebarFooter` takes the attributes of `<div>`.

## Preview

- **Navigation**: Navigation on the frame: places, recent chats, settings at the bottom.

## In a design

```js
const { Sidebar, SidebarHeader, SidebarSection, SidebarItem, SidebarFooter } = window.Allied;
```
