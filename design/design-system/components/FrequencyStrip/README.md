# FrequencyStrip

Where in a work something comes up: a cell for each part (a chapter, a page), darker the more often it is there. It shows a pattern, not numbers; `label` says what the pattern is, for assistive technology.

## Props

`FrequencyStrip` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the strip shows, in words ("Hands shake: in 9 of 14 chapters"). |
| `parts` (required) | `readonly Frequency[]` |  |  |
| `className` | `string` |  |  |

## Helpers

- `Frequency`: How often something comes up in one part of a work: not at all, now and then, or often.

## Preview

- **Pattern**: One habit over fourteen chapters.

## In a design

```js
const { FrequencyStrip } = window.Allied;
```
