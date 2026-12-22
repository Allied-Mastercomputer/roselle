# ShowMore

The control under a cut list or text: a pill on a hairline that says `moreLabel` or `lessLabel`. It does not hide anything itself; the caller shows more when `expanded` turns true.

## Props

`ShowMore` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `expanded` (required) | `boolean` |  |  |
| `onExpandedChange` (required) | `(expanded: boolean) => void` |  |  |
| `moreLabel` (required) | `string` |  |  |
| `lessLabel` (required) | `string` |  |  |
| `line` | `boolean` | `true` |  |
| `className` | `string` |  |  |

## Preview

- **On ALine**
- **Bare**

## In a design

```js
const { ShowMore } = window.Allied;
```
