# Tabs

Panels switched by a row of triggers.

## Props

`Tabs` takes the props of radix-ui's `Tabs.Root`: `value`, `defaultValue`, `onValueChange`, `orientation`, `dir`, `activationMode`, `asChild`.

## Parts

### TabsList

The row of triggers. `TabsList` takes the props of radix-ui's `Tabs.List`: `loop`, `asChild`.

### TabsTrigger

One trigger. `TabsTrigger` takes the props of radix-ui's `Tabs.Trigger`: `value`, `asChild`.

### TabsContent

One panel. `TabsContent` takes the props of radix-ui's `Tabs.Content`: `value`, `forceMount`, `asChild`.

## Preview

- **Three**

## In a design

```js
const { Tabs, TabsList, TabsTrigger, TabsContent } = window.Allied;
```
