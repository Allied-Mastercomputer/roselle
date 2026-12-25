# Sidebar

The app's navigation column, standing on the frame beside the floating panel. `rail` collapses it: its items show their icons only, each with its name in a tooltip (which needs a `TooltipProvider`), and its sections lose their titles.

## Props

`Sidebar` takes the props below and the attributes of `<nav>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `rail` | `boolean` | `false` |  |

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

One place in the navigation: `active` marks the one shown, `count` says how many things wait there, `trailing` holds a shortcut or a mark. `asChild` renders its single child (a router link, an `<a href>`) with the item's look, the icon, label and trailing inside it. `action` (a menu) takes the end of the row while the item is pointed at or holds the focus. In a rail only the icon and the count show. `SidebarItem` takes the props below and the attributes of `<button>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `LucideIcon` |  |  |
| `active` | `boolean` | `false` |  |
| `count` | `number` |  |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `asChild` | `boolean` | `false` |  |

### SidebarFooter

The bottom of the sidebar; its items go in a `SidebarSection`, so each row sits in a list. `SidebarFooter` takes the attributes of `<div>`.

## Preview

- **Navigation**: Navigation on the frame: places, recent chats, settings at the bottom.
- **Rail**: Collapsed to its rail: the icons, the count of what waits, and each name in a tooltip.

## In a design

```js
const { Sidebar, SidebarHeader, SidebarSection, SidebarItem, SidebarFooter } = window.Allied;
```
