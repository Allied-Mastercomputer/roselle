# Screen

One phone screen: a top bar, a body that scrolls and what stays at the bottom (an `ActionBar` or the `BottomNav`). It sets the mobile layer, so every component inside takes its phone size, and it holds an open `BottomSheet` in `overlay`, and a `FloatingBar` over the end of the body in `floating`. The bars keep clear of the system's own areas at the top and the bottom, and the top bar draws its edge once the body scrolls under it.

## Props

`Screen` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The screen's name for assistive technology. |
| `top` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `bottom` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `overlay` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `floating` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  | Classes of the scrolling body. |

## Preview

- **Whole**: A list with its bar and its action, inside a drawn phone.

## In a design

```js
const { Screen } = window.Allied;
```
