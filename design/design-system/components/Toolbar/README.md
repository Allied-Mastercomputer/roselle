# Toolbar

Tools that float over what they work on, in one row, or with `orientation="vertical"` in one column: `ToolButton`s, a `SwatchPicker`, the main act as a `Button` at the end, with a `ToolbarSeparator` between groups. Tab enters and leaves it, the arrow keys move inside.

## Props

`Toolbar` takes the props below and the props of radix-ui's `Toolbar.Root` (except `aria-label`): `dir`, `asChild`, `orientation`, `loop`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The toolbar's name for assistive technology. |

## Parts

### ToolbarStatus

What goes on while the toolbar is up: a lamp that is red while `live`, the time so far and a `detail`. `ToolbarStatus` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `live` (required) | `boolean` |  |  |
| `value` (required) | `string` |  | The time so far, or a short state. |
| `detail` | `string` |  |  |

### ToolbarGrip

Where a `Toolbar` is taken hold of to move it off what it covers; it stands first. The app moves the toolbar with the pointer, from `onPointerDown` on. A mouse only: whatever the toolbar covers can be reached without it too. `ToolbarGrip` takes the props below and the attributes of `<span>` (except `title`, `children`, `className`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |

### ToolbarNote

A few words between the tools, as high as they are: what is in hand, or what to press next. Where the bar has no room for all of them they are cut, before any tool gives way, and told whole when pointed at. `ToolbarNote` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

### ToolbarSeparator

The line between two groups of tools. `ToolbarSeparator` takes no props.

### ToolButton

One tool of a `Toolbar`. Its `label` stands under the icon with `showLabel`, for tools people meet rarely; without it the label is the tooltip, with the `keys` that do the same. `pressed` marks the tool in use, or one that is on, by a quiet ground and an icon in the accent; the solid fill is the main act's alone. Leave it out for a tool that acts once. `ToolButton` takes the props below and the props of radix-ui's `Toolbar.Button` (except `aria-pressed`, `aria-label`, `title`, `children`): `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `showLabel` | `boolean` | `false` |  |
| `pressed` | `boolean` |  |  |
| `off` | `boolean` | `false` | What it turns on and off is off: its icon is struck through. It goes with `pressed={false}`. |
| `keys` | `readonly string[]` | `[]` | The keys that do the same, held together. |
| `hint` | `{ readonly side?: "top" \| "right" \| "bottom" \| "left"; readonly open?: boolean; }` |  | Where the tooltip stands, and whether it is kept in sight, as in a picture of it. |

## Preview

- **Icons**: Icons alone; each label is a tooltip.
- **Labelled**: With the label under each icon.
- **Recording**: While something is being recorded.
- **Switches**: What a recording takes with it; the icon of one that is off is struck through.
- **Upright**: In one column, beside what is worked on.

## In a design

```js
const { Toolbar, ToolbarStatus, ToolbarGrip, ToolbarNote, ToolbarSeparator, ToolButton } = window.Allied;
```
