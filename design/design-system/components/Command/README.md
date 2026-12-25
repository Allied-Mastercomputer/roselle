# Command

A filterable list of actions driven by the keyboard.

## Props

`Command` takes the props of cmdk's `Command`: `children`, `defaultValue`, `asChild`, `label`, `shouldFilter`, `filter`, `value`, `onValueChange`, `loop`, `disablePointerSelection`, `vimBindings`.

## Parts

### CommandInput

The filter field. `CommandInput` takes the props of cmdk's `Command.Input`: `asChild`, `value`, `onValueChange`.

### CommandList

The scrolling list under the field. `CommandList` takes the props of cmdk's `Command.List`: `children`, `asChild`, `label`.

### CommandEmpty

What the list shows when nothing matches. `CommandEmpty` takes the props of cmdk's `Command.Empty`: `children`, `asChild`.

### CommandGroup

A titled group of actions. `CommandGroup` takes the props of cmdk's `Command.Group`: `children`, `asChild`, `heading`, `value`, `forceMount`.

### CommandItem

One action. `CommandItem` takes the props of cmdk's `Command.Item`: `children`, `asChild`, `disabled`, `onSelect`, `value`, `keywords`, `forceMount`.

### CommandShortcut

A key hint at the end of an action. `CommandShortcut` takes the attributes of `<span>`.

### CommandFooter

The strip under the list that says which keys do what: a `CommandHint` for each. `CommandFooter` takes the attributes of `<div>`.

### CommandHint

One hint of a `CommandFooter`: its keys, then what they do. `CommandHint` takes the props below and the attributes of `<span>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `keys` (required) | `readonly ReactNode[]` |  |  |

## Preview

- **Palette**

## In a design

```js
const { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandFooter, CommandHint } = window.Allied;
```
