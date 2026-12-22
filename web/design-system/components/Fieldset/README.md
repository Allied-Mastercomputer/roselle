# Fieldset

Related controls in one framed group: the legend and a line under it, the controls, and a sunken footer for a hint and the actions. `disabled` turns every control inside off at once.

## Props

`Fieldset` takes the props below and the attributes of `<fieldset>`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `legend` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `footer` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |

## Preview

- **With Footer**
- **Disabled**

## In a design

```js
const { Fieldset } = window.Allied;
```
