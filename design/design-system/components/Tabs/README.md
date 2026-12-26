# Tabs

A set of panels, one shown at a time.

## Props

`Tabs` takes the props of radix-ui's `Tabs.Root`: `value`, `defaultValue`, `onValueChange`, `orientation`, `dir`, `activationMode`, `asChild`.

## Parts

### TabsList

The row of tabs: `line` underlines the chosen tab along a hairline (page sections), `segmented` raises it inside a sunken track (a view switch in a toolbar). On a phone the tabs share the width, and a line of more than fit scrolls sideways. `TabsList` takes the props below and the props of radix-ui's `Tabs.List`: `loop`, `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"line" \| "segmented"` | `"line"` |  |

### TabsTrigger

One tab. `TabsTrigger` takes the props of radix-ui's `Tabs.Trigger`: `value`, `asChild`.

### TabsContent

The panel of one tab. `TabsContent` takes the props of radix-ui's `Tabs.Content`: `value`, `forceMount`, `asChild`.

## Preview

- **Line**: Page sections: an underline along a hairline.
- **Segmented**: A view switch in a toolbar: the chosen tab raised in a sunken track.
- **On Mobile**: The same on a phone: a touch target high, with the phone's text.

## In a design

```js
const { Tabs, TabsList, TabsTrigger, TabsContent } = window.Allied;
```
