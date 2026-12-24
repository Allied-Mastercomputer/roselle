# Breadcrumbs

Where the open page sits: each level a link, split by chevrons, the last one marked as the current page; a narrow screen shows that one alone.

## Props

`Breadcrumbs` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` (required) | `readonly Crumb[]` |  |  |
| `label` (required) | `string` |  |  |
| `className` | `string` |  |  |

## Helpers

- `Crumb`: One step of the path: a link, or plain text when it has no `href`; the last one is where you are.

## Preview

- **Page Path**

## In a design

```js
const { Breadcrumbs } = window.Allied;
```
