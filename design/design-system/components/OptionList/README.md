# OptionList

Settings that belong together, one `OptionRow` each, in one frame.

## Props

`OptionList` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### OptionRow

One setting: its icon and name, a `detail` under it, what it is set to in `value`, and its `control` at the end. Pressing anywhere on the row works the control. `warning` says the detail needs a look. A `disabled` one cannot be chosen now, and its detail says why; the control is disabled with it. `path` is where something is kept, in place of the detail: on one line, cut in the middle where it does not fit. `OptionRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `label` (required) | `string` |  |  |
| `detail` | `string` |  |  |
| `path` | `string` |  |  |
| `value` | `string` |  |  |
| `warning` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` |  |
| `control` (required) | `ReactNode` |  | A `Switch`, a `Select` or a `Button`. |

## Preview

- **Switches**: On and off, with what each is set to.
- **Values**: A value to change, and one that needs a look.

## In a design

```js
const { OptionList, OptionRow } = window.Allied;
```
