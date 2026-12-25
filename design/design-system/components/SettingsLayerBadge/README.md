# SettingsLayerBadge

The layer that set a value, beside its control. With `onReset` a button hands the value back to the layer below; `resetLabel` is its text and `resetHint` says to which layer.

## Props

`SettingsLayerBadge` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |
| `onReset` | `() => void` |  |  |
| `resetLabel` | `string` | `"Reset"` |  |
| `resetHint` | `string` |  |  |
| `disabled` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Parts

### SettingsLayers

The layers settings are read from, lowest first: a later one wins. The names share a column as wide as the longest of them; in a narrow place each stands above where its layer is kept. `SettingsLayers` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `layers` (required) | `readonly SettingsLayer[]` |  |  |
| `className` | `string` |  |  |

### RunnerCard

One runner of model steps: its name and kind, the layers that define it, whether it runs (`status`), the model of each alias, its settings, and what can be done to it (`actions`). `children` is what an action came to. `RunnerCard` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` (required) | `string` |  |  |
| `kind` (required) | `string` |  |  |
| `layer` | `string` |  |  |
| `status` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `models` | `readonly { readonly alias: string; readonly model: string; readonly layer?: string \| undefined; }[]` | `[]` |  |
| `facts` | `readonly RunnerFact[]` | `[]` |  |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### ProfileTable

The routes of one profile: each alias with its runner, model, fallbacks and the layer that set it. `ProfileTable` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The table's name for screen readers. |
| `columns` (required) | `ProfileColumns` |  |  |
| `routes` (required) | `readonly ProfileRoute[]` |  |  |
| `className` | `string` |  |  |

### TrustRow

One setting that starts a program, as the files write it: its key, layer, value and file, and what happens while it is skipped. `TrustRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `setting` (required) | `string` |  |  |
| `layer` (required) | `string` |  |  |
| `value` (required) | `string` |  |  |
| `file` (required) | `string` |  |  |
| `skipped` | `string` |  |  |
| `className` | `string` |  |  |

## Helpers

- `SettingsLayer`: One layer of the settings: its name, where it is kept, what it is for, and something to know about it.
- `RunnerFact`: One setting of a runner: its key, its value, the layer it comes from, and a warning ("needs trust").
- `ProfileRoute`: Where one alias of a profile goes.
- `ProfileColumns`: The column titles of a `ProfileTable`; `layer` is read out only.

## Preview

- **Values**: Settings whose values come in layers: each shows the layer that set it, and goes back to the one below.
- **Layers**: Where the layers are kept, lowest first.
- **Runners**: Runners: one that runs, and one whose key is missing.
- **Profile**: The routes of a profile.
- **Trust**: The programs a project's files name, to read before trusting it.

## In a design

```js
const { SettingsLayerBadge, SettingsLayers, RunnerCard, ProfileTable, TrustRow } = window.Allied;
```
