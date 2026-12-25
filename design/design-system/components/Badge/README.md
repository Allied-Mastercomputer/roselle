# Badge

A short label: a count, a kind or a run state.

## Props

`Badge` takes the props below and the attributes of `<span>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"info" \| "warning" \| "danger" \| "waiting" \| "running" \| "success" \| "default" \| "secondary" \| "outline" \| "accent" \| "destructive"` | `"default"` |  |
| `size` | `"default" \| "sm"` | `"default"` |  |
| `asChild` | `boolean` | `false` |  |

## Preview

- **Variants**: Every variant: the plain ones, then the run states.
- **Small**: The small size, for dense rows.

## In a design

```js
const { Badge } = window.Allied;
```
