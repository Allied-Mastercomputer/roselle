# WindowFrame

A window that draws its own frame: a `TitleBar` at the top, `WindowBar`s for what acts on the whole window, and the content between them. The app gives it its size.

## Props

`WindowFrame` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | The window's name for assistive technology. |
| `className` | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## Parts

### WindowBar

A row of controls along an edge of a window: under the title for what changes the view, at the bottom for what is done with it. What stands in `end` goes to the far side, the main act last. `WindowBar` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `edge` | `"top" \| "bottom"` | `"top"` |  |
| `end` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  |  |

### WindowNav

The places of a window, one under the other along its side. `WindowNav` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the places are, for assistive technology. |
| `items` (required) | `readonly { readonly value: Value; readonly label: string; }[]` |  |  |
| `value` (required) | `Value` |  |  |
| `onValueChange` (required) | `(value: Value) => void` |  |  |

## Preview

- **With Bars**: A window with its title, a bar of controls, its content and what is done with it.
- **With Places**: A window with places along its side.

## In a design

```js
const { WindowFrame, WindowBar, WindowNav } = window.Allied;
```
