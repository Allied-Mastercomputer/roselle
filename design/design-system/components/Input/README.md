# Input

A single-line text field in three heights. `leading` and `trailing` sit inside its frame: text ("https://", ".md") shows in a sunken box split off by a hairline, anything else (an icon, a button, a key) sits on the field itself.

## Props

`Input` takes the props below and the attributes of `<input>` (except `size`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"default" \| "sm" \| "lg"` | `"default"` |  |
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `trailing` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `bare` | `boolean` | `false` | Draws no frame and no ground, for a field that is the title of a screen: the `field` of a `ScreenHeader`. |

## Parts

### SearchInput

A search field: the magnifier in front, a clear button (`clearLabel`) once something is typed, and `shortcut` (a `Kbd` pair) while it is empty. `SearchInput` takes the props below and the props of `Input` (except `value`, `onChange`, `leading`, `trailing`, `type`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"default" \| "sm" \| "lg"` |  |  |
| `bare` | `boolean` | `false` | Draws no frame and no ground, for a field that is the title of a screen: the `field` of a `ScreenHeader`. |
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |
| `clearLabel` (required) | `string` |  |  |
| `shortcut` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **States**
- **Sizes**: Small, default and large.
- **Leading And Trailing**: Text boxes and icons inside the frame.
- **Search Field**: Empty with its shortcut, then typed in with the clear button.
- **On Mobile**: The same on a phone: a touch target high, with the phone's text.

## In a design

```js
const { Input, SearchInput } = window.Allied;
```
