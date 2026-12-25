# SwitchRow

A setting that is on or off, effective at once: the whole row turns the switch at its end.

## Props

`SwitchRow` takes the props below: `defaultChecked`, `checked`, `onCheckedChange`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `React.ReactNode` |  |  |
| `overline` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<React.ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | A short line over the title: where it is from, whose it is. |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<React.ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `leading` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<React.ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  | An icon, an `Avatar` or a number before the text. |

## Preview

- **Settings**: Settings that are on or off; a tap anywhere on the row turns it.

## In a design

```js
const { SwitchRow } = window.Allied;
```
