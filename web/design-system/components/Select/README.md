# Select

A choice of one value from a list.

## Props

`Select` takes the props of radix-ui's `Select.Root`: `children`, `open`, `defaultOpen`, `onOpenChange`, `dir`, `name`, `autoComplete`, `disabled`, `required`, `form`, `value`, `defaultValue`, `onValueChange`.

## Parts

### SelectValue

The chosen value, or the placeholder. `SelectValue` takes the props of radix-ui's `Select.Value`: `placeholder`, `asChild`.

### SelectTrigger

The button that opens the list. `SelectTrigger` takes the props below and the props of radix-ui's `Select.Trigger`: `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"default" \| "sm" \| "lg"` | `"default"` |  |

### SelectContent

The list of choices. `SelectContent` takes the props of radix-ui's `Select.Content`: `forceMount`, `onCloseAutoFocus`, `onEscapeKeyDown`, `onPointerDownOutside`, `position`, `asChild`, `side`, `sideOffset`, `align`, `alignOffset`, `arrowPadding`, `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `sticky`, `hideWhenDetached`, `updatePositionStrategy`.

### SelectItem

One choice; `description` shows under it in the list but not in the trigger. `SelectItem` takes the props below and the props of radix-ui's `Select.Item`: `value`, `disabled`, `textValue`, `asChild`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview


## In a design

```js
const { Select, SelectValue, SelectTrigger, SelectContent, SelectItem } = window.Allied;
```
