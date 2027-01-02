# ScreenHeader

The bar at the top of a screen: the way back, the title in the middle with a line under it, one or two actions. A screen opened over another closes (`leave="close"`); one further in goes back. `large` sets the title big at the left, for the first screen of a tab; it shrinks into the bar once the body scrolls. `start` keeps it in the bar, at the left.

## Props

`ScreenHeader` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `leave` | `"back" \| "close"` | `"back"` |  |
| `leaveLabel` | `string` |  | The name of the back or close button for assistive technology. |
| `onLeave` | `() => void` |  | Goes back or closes; without it the bar has no such button, as on a tab's first screen. |
| `actions` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `large` | `boolean` | `false` |  |
| `start` | `boolean` | `false` | Sets the title at the left of the bar and not in its middle. |
| `field` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | Stands in the bar in place of the title, as wide as the room between the buttons: a bare `SearchInput`. |

## Preview

- **Back**: Further in: the way back, and a line under the title.
- **Close**: Opened over another screen: it closes.
- **First**: A main place's first screen: no way back, one action.
- **Long Title**: A title longer than the bar is cut, never wrapped.
- **At The Start**: The title at the left of the bar.

## In a design

```js
const { ScreenHeader } = window.Allied;
```
