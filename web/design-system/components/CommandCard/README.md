# CommandCard

A command the agent ran, as a card: its state, the command after a prompt sign, the exit code when it is not 0, how long it took, a copy button and, with `onRerun`, a button that runs it again. With `output` the card opens on what the command printed, ANSI colours kept. `exitLabel` words the exit code, with `{code}` for the number.

## Props

`CommandCard` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `command` (required) | `string` |  |  |
| `status` (required) | `RunStatus` |  |  |
| `exitCode` | `number` |  |  |
| `duration` | `string` |  |  |
| `output` | `string` |  |  |
| `outputLabel` (required) | `string` |  |  |
| `copyLabel` (required) | `string` |  |  |
| `onRerun` | `() => void` |  |  |
| `rerunLabel` | `string` | `"Run again"` |  |
| `exitLabel` | `string` | `"exit {code}"` |  |
| `defaultOpen` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Preview

- **Passed**: A command that passed, opened on what it printed.
- **Failed**: A command that failed shows its exit code.
- **Running**: Still running, nothing printed yet.

## In a design

```js
const { CommandCard } = window.Allied;
```
