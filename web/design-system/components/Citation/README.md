# Citation

A numbered mark after a claim in an answer; pressed, it shows the source: its `title`, where it is (`detail`: a path and line, an address) and an excerpt.

## Props

`Citation` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `index` (required) | `number` |  |  |
| `title` (required) | `string` |  |  |
| `detail` | `string` |  |  |
| `children` | `React.ReactNode` |  |  |

## Parts

### SourceList

The sources an answer used, as a titled list. `SourceList` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### Source

One source in a `SourceList`, with the number its citations carry; `onSelect` opens it. `Source` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `index` (required) | `number` |  |  |
| `title` (required) | `string` |  |  |
| `detail` | `string` |  |  |
| `onSelect` | `() => void` |  |  |

## Preview

- **In Text**: Numbered marks inside an answer.
- **Sources**: The sources an answer used.

## In a design

```js
const { Citation, SourceList, Source } = window.Allied;
```
