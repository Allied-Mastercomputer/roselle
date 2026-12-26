# Choicebox

A set of large choices of which one is picked; lays its items out in a grid. A phone lists them in a `ChoiceList`.

## Props

`Choicebox` takes the props of radix-ui's `RadioGroup.Root`: `name`, `form`, `required`, `disabled`, `dir`, `orientation`, `loop`, `defaultValue`, `value`, `onValueChange`, `asChild`.

## Parts

### ChoiceboxItem

One large choice: a title, a line under it, and the round mark on the right. `ChoiceboxItem` takes the props below and the props of radix-ui's `RadioGroup.Item` (except `title`): `value`, `asChild`, `checked`, `required`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

### ChoiceboxCheck

A large choice that is on or off by itself, for a set where several can be picked. `ChoiceboxCheck` takes the props below and the props of radix-ui's `Checkbox.Root` (except `title`): `defaultChecked`, `asChild`, `checked`, `onCheckedChange`, `required`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **Single**: One of several.
- **Several**: Several at once.
- **On Mobile**: The same on a phone: a touch target high, with the phone's text.

## In a design

```js
const { Choicebox, ChoiceboxItem, ChoiceboxCheck } = window.Allied;
```
