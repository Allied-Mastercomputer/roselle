# Carousel

Pictures in one place that give way to each other by themselves, with a mark for each under them. They follow a finger, and rest while a pointer or the focus is on them and when the system is set to less motion.

## Props

`Carousel` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the pictures are, for assistive technology. |
| `aspectRatio` (required) | `number` |  | The width of a picture in heights. |
| `every` | `number` | `5000` | How long each one stays, in milliseconds; 0 leaves the turning to the finger. |
| `place` | `(shown: number, count: number) => string` | `(shown, count) => `${String(shown)} / ${String(count)}`` | Which one it is, in words, for assistive technology. |
| `children` (required) | `React.ReactNode` |  |  |

## Preview

- **Pictures**: Three pictures that turn by themselves.

## In a design

```js
const { Carousel } = window.Allied;
```
