# Note

A line that asks for attention or adds a fact: an icon, an optional bold `label` ("Note:"), the text, and an `action` (a small button) on the right. `variant` colours it by the status it reports.

## Props

`Note` takes the props below and the attributes of `<div>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"default" \| "success" \| "danger" \| "warning" \| "info"` | `"default"` |  |
| `size` | `"default" \| "sm"` | `"default"` |  |
| `label` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `action` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **Variants**: Every variant, a small one and one with an action.

## In a design

```js
const { Note } = window.Allied;
```
