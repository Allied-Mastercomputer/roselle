# CommandDialog

A command list in a modal window near the top, as the command palette uses it. Escape or the scrim closes it, which its `CommandFooter` says; `closeLabel` names the close button only assistive technology finds.

## Props

`CommandDialog` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` (required) | `boolean` |  |  |
| `onOpenChange` (required) | `(open: boolean) => void` |  |  |
| `title` (required) | `string` |  |  |
| `closeLabel` (required) | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Open**: The palette in its dialog, open.

## In a design

```js
const { CommandDialog } = window.Allied;
```
