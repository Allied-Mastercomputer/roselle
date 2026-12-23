# WorkspaceSwitch

The sidebar's top row: the open workspace, its mark, name and one line, which opens the list of workspaces. `children` is the mark.

## Props

`WorkspaceSwitch` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `href` | `string` |  | Where the list of workspaces is; without it the switch is a button that runs `onClick`. |
| `onClick` | `() => void` |  |  |
| `label` | `string` | `"Switch workspace"` |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

## Parts

### SidebarPrimary

The row under the switch: the workspace's main action ("New chat") across the row, with icon actions beside it (`children`: search, a quick note). `SidebarPrimary` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `href` | `string` |  | Where the action leads; without it the action is a button that runs `onClick`. |
| `onClick` | `() => void` |  |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### SidebarStatus

The card at the foot of the sidebar: what the workspace is doing now. `children` is the indicator. `SidebarStatus` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `detail` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `href` | `string` |  | Where the card leads; with `onClick` and no `href` it is a button; with neither, plain text. |
| `onClick` | `() => void` |  |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### BackLink

"Back to …" at the top of a sidebar that leaves the workspace: settings and the other pages of the app. `BackLink` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `href` | `string` |  | Where back is; without it the link is a button that runs `onClick`. |
| `onClick` | `() => void` |  |  |
| `className` | `string` |  |  |

### SettingsRow

One setting: its name and one line on the left, its control (`children`) on the right. `SettingsRow` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### StartScreenMark

The mark above a start screen's question: the app's mascot or logo, centred, placed first wherever it is written. `StartScreenMark` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |

### StartScreen

The empty start of a conversation: the mark (`StartScreenMark`, shown first), the question, one line, then the rest of `children` (the composer), the suggestions and one status line, centred in the measure of a chat. `StartScreen` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `description` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `suggestions` | `readonly Suggestion[]` | `[]` |  |
| `suggestionsLabel` | `string` | `"Try asking"` |  |
| `status` | `string \| number \| bigint \| boolean \| React.ReactElement<unknown, string \| React.JSXElementConstructor<any>> \| Iterable<ReactNode> \| React.ReactPortal \| Promise<AwaitedReactNode>` |  |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### FlowHeader

The header of a full-page flow (a new workspace, a first run): the mark (`children`) and title, the steps, and a close button that keeps the draft. `FlowHeader` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `steps` | `readonly FlowStep[]` | `[]` |  |
| `closeHref` | `string` |  |  |
| `closeLabel` | `string` | `"Close and keep the draft"` |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

### WorkspaceMenu

The list of workspaces the switch opens: a field to find one (`searchPlaceholder`), groups of rows (pinned, recent), then actions (`children`) at the foot. `WorkspaceMenu` takes the props below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `groups` (required) | `readonly { readonly label: string; readonly entries: readonly WorkspaceEntry[]; }[]` |  |  |
| `searchPlaceholder` | `string` |  |  |
| `children` | `React.ReactNode` |  |  |
| `className` | `string` |  |  |

## Helpers

- `Suggestion`: One suggested first message of a start screen: a group word over its text.
- `FlowStep`: One step of a flow; `current` marks the one shown.
- `WorkspaceEntry`: One workspace in the list: its name, where it lives, and a note (when it was opened, a warning).

## Preview

- **Workspace Sidebar**: The sidebar every workspace app opens with: the switch, the main action, its places, and the status card.
- **Settings Page**: A page outside the workspace: the way back at the top of its sidebar, and settings in rows.
- **Start**: The empty start of a conversation.
- **Flow**: The header of a full-page flow, on its second step.
- **Workspaces**: The list of workspaces the switch opens.

## In a design

```js
const { WorkspaceSwitch, SidebarPrimary, SidebarStatus, BackLink, SettingsRow, StartScreenMark, StartScreen, FlowHeader, WorkspaceMenu } = window.Allied;
```
