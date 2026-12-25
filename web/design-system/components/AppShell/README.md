# AppShell

An app's frame: the sidebar stands on the frame itself, and everything else sits in one floating panel inset from the frame's edges. Regions inside the panel are split by hairlines (`ShellHeader`, `ShellAside`), never by nested panels.

## Props

`AppShell` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `sidebar` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

## Parts

### TopShell

A page that stands outside a workspace: no sidebar, a header on the frame itself (`header`: a `TopBar`, or a `FlowHeader`) and one floating surface under it. `TopShell` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `header` (required) | `ReactNode` |  |  |
| `children` (required) | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### TopBar

The header of a `TopShell`: the app's brand at the start, what the app is doing and its settings at the end. `TopBar` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `brand` (required) | `ReactNode` |  |  |
| `children` | `React.ReactNode` |  |  |

### ShellPane

A column of the panel: a header on top and content under it. `ShellPane` takes the attributes of `<section>`.

### ShellHeader

The panel's header row: a title, then actions on the right. `ShellHeader` takes the attributes of `<header>`.

### ShellAside

A side column inside the panel (sources, details), split from the main column by a hairline. `ShellAside` takes the attributes of `<aside>`.

## Preview

- **Frame**: The frame alone: the sidebar on the frame and one floating panel; `ShellAside` adds a side column split by a hairline.

## In a design

```js
const { AppShell, TopShell, TopBar, ShellPane, ShellHeader, ShellAside } = window.Allied;
```
