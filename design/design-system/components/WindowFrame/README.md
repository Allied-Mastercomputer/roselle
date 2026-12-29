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

The places of a window, one under the other along its side, in groups if some have a `heading`. `start` stands above them, such as the sign of the app, and `end` holds the places that belong at the bottom, such as the settings. `WindowNav` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  | What the places are, for assistive technology. |
| `items` (required) | `readonly WindowPlace<Value>[]` |  |  |
| `start` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `end` | `readonly WindowPlace<Value>[]` | `[]` |  |
| `value` (required) | `Value` |  |  |
| `onValueChange` (required) | `(value: Value) => void` |  |  |

### WindowBody

The middle of a window: a `WindowStage` with `WindowPanel`s beside it. `WindowBody` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

### WindowPanel

What can be set about the thing in the middle of a window, along one of its sides. `WindowPanel` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `side` (required) | `"bottom" \| "start" \| "end"` |  |  |
| `label` (required) | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

### WindowStage

Where a picture or a video is worked on, on a sunken ground; `tools`, a `Toolbar`, floats over its lower edge. `WindowStage` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tools` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

### StagePicture

The picture on a `WindowStage`, as large as it gets in the shape of a screen. `StagePicture` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

## Helpers

- `WindowPlace`: 

## Preview

- **With Bars**: A window with its title, a bar of controls, its content and what is done with it.
- **With Places**: A window with places along its side.

## In a design

```js
const { WindowFrame, WindowBar, WindowNav, WindowBody, WindowPanel, WindowStage, StagePicture } = window.Allied;
```
