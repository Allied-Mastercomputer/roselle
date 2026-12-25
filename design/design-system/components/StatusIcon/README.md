# StatusIcon

The icon of a state at the head of a row: a dashed ring, a spinner, a tick or a cross.

## Props

`StatusIcon` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` (required) | `RunStatus` |  |  |
| `className` | `string` |  |  |

## Parts

### Spinner

A spinning ring for work under way; `label` names it for assistive technology. `Spinner` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `className` | `string` |  |  |

### StatusDot

A small round dot for a state beside a name: a session, a deployment, a server. `StatusDot` takes the props below and the attributes of `<span>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` (required) | `RunStatus` |  |  |

## Helpers

- `RunStatus`: The states a step of work goes through.

## Preview

- **States**: Each state as the icon at the head of a row and as a dot beside a name.

## In a design

```js
const { StatusIcon, Spinner, StatusDot } = window.Allied;
```
