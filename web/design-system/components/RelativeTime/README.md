# RelativeTime

A time told as how long ago it was; hovering or focusing shows the exact local time and the UTC time under `localLabel` and `utcLabel`. `now` fixes the reference time (tests, stories); it defaults to the clock.

## Props

`RelativeTime` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `date` (required) | `number \| Date` |  |  |
| `now` | `number` |  |  |
| `locale` | `string` |  |  |
| `localLabel` (required) | `string` |  |  |
| `utcLabel` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Helpers

- `relativeTime`: `date` against `now` in the largest unit that fits ("5 minutes ago", "yesterday", "in 2 days").

## Preview

- **Range**: From seconds to months; hover one for the exact times.

## In a design

```js
const { RelativeTime } = window.Allied;
```
