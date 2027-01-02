# Tabs

A set of panels, one shown at a time.

## Props

`Tabs` takes the props of radix-ui's `Tabs.Root`: `value`, `defaultValue`, `onValueChange`, `orientation`, `dir`, `activationMode`, `asChild`.

## Parts

### TabsList

The row of tabs: `line` underlines the chosen tab along a hairline (page sections), `segmented` raises it inside a sunken track (a view switch in a toolbar). On a phone the tabs share the width, and a line of more than fit scrolls sideways. There `hug` keeps each tab as wide as its words, from the left, and `inset` the line under the chosen one. `TabsList` takes the props below and the props of radix-ui's `Tabs.List`: `loop`, `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"line" \| "segmented"` | `"line"` |  |
| `hug` | `boolean` | `false` | On a phone, each tab is as wide as its words, from the left of the row. |
| `inset` | `boolean` | `false` | On a phone, the line under the chosen tab is as wide as its words and not as the tab. |

### TabsTrigger

One tab. `TabsTrigger` takes the props of radix-ui's `Tabs.Trigger`: `value`, `asChild`.

### TabsContent

The panel of one tab. `TabsContent` takes the props of radix-ui's `Tabs.Content`: `value`, `forceMount`, `asChild`.

### TabPanels

The panels under the tabs `values`, in the same order, side by side: they slide to the one of `value`. `TabsContent` shows one at a time without a movement. `TabPanels` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` (required) | `string` |  |  |
| `values` (required) | `readonly string[]` |  |  |
| `children` (required) | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

## Preview

- **Line**: Page sections: an underline along a hairline.
- **Segmented**: A view switch in a toolbar: the chosen tab raised in a sunken track.
- **On Mobile**: The same on a phone: a touch target high, with the phone's text.
- **Sliding Panels**: On a phone: tabs as wide as their words, over panels that slide.

## In a design

```js
const { Tabs, TabsList, TabsTrigger, TabsContent, TabPanels } = window.Allied;
```
