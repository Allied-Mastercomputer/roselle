# Stepper

A number moved by small steps, with a full touch target on each side; the end of the range turns its button off.

## Props

`Stepper` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the number is, for assistive technology. |
| `value` (required) | `number` |  |  |
| `shown` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | The value as it reads, when a bare number does not say enough ("$1.50"). |
| `min` (required) | `number` |  |  |
| `max` (required) | `number` |  |  |
| `step` | `number` | `1` |  |
| `lessLabel` (required) | `string` |  |  |
| `moreLabel` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: number) => void` |  |  |

## Preview

- **Range**: Inside its range, and at the end of it.

## In a design

```js
const { Stepper } = window.Allied;
```
