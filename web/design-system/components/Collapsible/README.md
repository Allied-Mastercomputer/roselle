# Collapsible

A block that shows or hides its content.

## Props

`Collapsible` takes the props of radix-ui's `Collapsible.Root`: `defaultOpen`, `open`, `disabled`, `onOpenChange`, `asChild`.

## Parts

### CollapsibleTrigger

What opens and closes the block. `CollapsibleTrigger` takes the props of radix-ui's `Collapsible.Trigger`: `asChild`.

### CollapsibleContent

The content shown while the block is open. `CollapsibleContent` takes the props of radix-ui's `Collapsible.Content`: `forceMount`, `asChild`.

## Preview

- **Open**
- **Closed**

## In a design

```js
const { Collapsible, CollapsibleTrigger, CollapsibleContent } = window.Allied;
```
