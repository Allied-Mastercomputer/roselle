# Toolbar

Tools that float over what they work on, in one row: `ToolButton`s, a `SwatchPicker`, the main act as a `Button` at the end, with a `ToolbarSeparator` between groups. Tab enters and leaves it, the arrow keys move inside.

## Props

`Toolbar` takes the props below and the props of radix-ui's `Toolbar.Root` (except `aria-label`): `dir`, `asChild`, `orientation`, `loop`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The toolbar's name for assistive technology. |

## Parts

### ToolbarSeparator

The line between two groups of tools. `ToolbarSeparator` takes no props.

### ToolButton

One tool of a `Toolbar`. Its `label` stands under the icon with `showLabel`, for tools people meet rarely; without it the label is the tooltip. `pressed` marks the tool in use, or one that is on; leave it out for a tool that acts once. `ToolButton` takes the props below and the props of radix-ui's `Toolbar.Button` (except `aria-pressed`, `aria-label`, `title`, `children`): `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `showLabel` | `boolean` | `false` |  |
| `pressed` | `boolean` |  |  |

## Preview

- **Icons**: Icons alone; each label is a tooltip.
- **Labelled**: With the label under each icon.

## In a design

```js
const { Toolbar, ToolbarSeparator, ToolButton } = window.Allied;
```
