# Segmented

One choice of a few, all in sight, in a sunken track with the chosen one raised: a view, a density. It is a group of radio buttons; `Tabs` with `segmented` is for switching panels. On a phone it fills the width in equal parts, as it does with `fill` anywhere.

## Props

`Segmented` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The group's name for screen readers. |
| `value` (required) | `Value` |  |  |
| `options` (required) | `readonly { readonly value: Value; readonly label: ReactNode; readonly icon?: ReactNode; }[]` |  | With an `icon` only that is seen, and the label is its tooltip and its name for screen readers, unless `labels`. |
| `onValueChange` (required) | `(value: Value) => void` |  |  |
| `disabled` | `boolean` | `false` |  |
| `fill` | `boolean` | `false` |  |
| `labels` | `boolean` | `false` | Shows the label after the icon. |
| `className` | `string` |  |  |

## Preview

- **Choice**: One of two views.
- **Disabled**: A choice that cannot change now.
- **On Mobile**: The same on a phone: a touch target high, with the phone's text.
- **Icons And Labels**: Each icon with its label.

## In a design

```js
const { Segmented } = window.Allied;
```
