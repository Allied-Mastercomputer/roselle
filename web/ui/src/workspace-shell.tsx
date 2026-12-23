import { ArrowLeftIcon, ChevronsUpDownIcon, PlusIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { buttonVariants } from "./button";
import { cn } from "./cn";
import { Input } from "./input";
import { focusRing } from "./styles";

// The shell every workspace app shares, as components, so each app composes it instead of drawing it: the
// sidebar's switch, its main action and its status card; the way back from a page outside the workspace; a setting's
// row; the empty start of a conversation; the header of a full-page flow; and the list of workspaces.

/**
 * The sidebar's top row: the open workspace, its mark, name and one line, which opens the list of workspaces.
 * `children` is the mark.
 */
export function WorkspaceSwitch({
  title,
  detail,
  href,
  onClick,
  label = "Switch workspace",
  children,
  className,
}: {
  readonly title: ReactNode;
  readonly detail?: ReactNode | undefined;
  /** Where the list of workspaces is; without it the switch is a button that runs `onClick`. */
  readonly href?: string | undefined;
  readonly onClick?: (() => void) | undefined;
  readonly label?: string;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  const Tag = href === undefined ? "button" : "a";
  return (
    <Tag
      href={href}
      type={href === undefined ? "button" : undefined}
      onClick={onClick}
      aria-label={label}
      data-slot="workspace-switch"
      className={cn(
        focusRing,
        "flex h-shell-header w-full items-center gap-row-gap rounded-control px-inset text-left text-text-primary transition-colors ease-fade hover:bg-surface-hover",
        className,
      )}
    >
      {children && <span className="flex shrink-0">{children}</span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label-14">{title}</span>
        {detail !== undefined && <span className="truncate text-label-12 text-text-secondary">{detail}</span>}
      </span>
      <ChevronsUpDownIcon aria-hidden className="size-icon-sm shrink-0 text-text-secondary" />
    </Tag>
  );
}

/**
 * The row under the switch: the workspace's main action ("New chat") across the row, with icon actions beside it
 * (`children`: search, a quick note).
 */
export function SidebarPrimary({
  label,
  href,
  onClick,
  children,
  className,
}: {
  readonly label: string;
  /** Where the action leads; without it the action is a button that runs `onClick`. */
  readonly href?: string | undefined;
  readonly onClick?: (() => void) | undefined;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  const Tag = href === undefined ? "button" : "a";
  return (
    <div data-slot="sidebar-primary" className={cn("flex items-center gap-inline-gap px-inset", className)}>
      <Tag
        href={href}
        type={href === undefined ? "button" : undefined}
        onClick={onClick}
        className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "flex-1")}
      >
        <PlusIcon aria-hidden />
        {label}
      </Tag>
      {children}
    </div>
  );
}

/** The card at the foot of the sidebar: what the workspace is doing now. `children` is the indicator. */
export function SidebarStatus({
  title,
  detail,
  href,
  onClick,
  children,
  className,
}: {
  readonly title: ReactNode;
  readonly detail?: ReactNode | undefined;
  /** Where the card leads; with `onClick` and no `href` it is a button; with neither, plain text. */
  readonly href?: string | undefined;
  readonly onClick?: (() => void) | undefined;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  const Tag = href !== undefined ? "a" : onClick !== undefined ? "button" : "div";
  const live = Tag !== "div";
  return (
    <Tag
      href={href}
      type={Tag === "button" ? "button" : undefined}
      onClick={onClick}
      data-slot="sidebar-status"
      className={cn(
        "mx-inset mb-inset flex flex-col gap-inset rounded-control-lg bg-surface-ground p-inset-wide text-left shadow-small",
        live && cn(focusRing, "transition-colors ease-fade hover:bg-surface-hover"),
        className,
      )}
    >
      <span className="flex items-center gap-row-gap text-label-13 text-text-primary">
        {children}
        {title}
      </span>
      {detail !== undefined && <span className="text-copy-13 text-text-secondary">{detail}</span>}
    </Tag>
  );
}

/** "Back to …" at the top of a sidebar that leaves the workspace: settings and the other pages of the app. */
export function BackLink({
  label,
  href,
  onClick,
  className,
}: {
  readonly label: string;
  /** Where back is; without it the link is a button that runs `onClick`. */
  readonly href?: string | undefined;
  readonly onClick?: (() => void) | undefined;
  readonly className?: string;
}) {
  const Tag = href === undefined ? "button" : "a";
  return (
    <Tag
      href={href}
      type={href === undefined ? "button" : undefined}
      onClick={onClick}
      data-slot="back-link"
      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-shell-header self-start", className)}
    >
      <ArrowLeftIcon aria-hidden />
      {label}
    </Tag>
  );
}

/** One setting: its name and one line on the left, its control (`children`) on the right. */
export function SettingsRow({
  label,
  description,
  children,
  className,
}: {
  readonly label: ReactNode;
  readonly description?: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      data-slot="settings-row"
      className={cn(
        "flex items-center justify-between gap-section-gap border-t border-line-subtle py-inset-wide first:border-t-0",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col">
        <span className="text-label-14 text-text-primary">{label}</span>
        {description !== undefined && <span className="text-copy-13 text-text-secondary">{description}</span>}
      </div>
      {children}
    </div>
  );
}

/** The mark above a start screen's question: the app's mascot or logo, centred, placed first wherever it is written. */
export function StartScreenMark({ children }: { readonly children: ReactNode }) {
  return (
    <div data-slot="start-screen-mark" className="order-first flex justify-center">
      {children}
    </div>
  );
}

/** One suggested first message of a start screen: a group word over its text. */
export type Suggestion = { readonly group?: string; readonly text: string; readonly href?: string };

/**
 * The empty start of a conversation: the mark (`StartScreenMark`, shown first), the question, one line, then the
 * rest of `children` (the composer), the suggestions and one status line, centred in the measure of a chat.
 */
export function StartScreen({
  title,
  description,
  suggestions = [],
  suggestionsLabel = "Try asking",
  status,
  children,
  className,
}: {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly suggestions?: readonly Suggestion[];
  readonly suggestionsLabel?: string;
  readonly status?: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      data-slot="start-screen"
      className={cn("flex min-h-full items-center justify-center px-card-padding py-region-gap", className)}
    >
      <div className="flex w-full max-w-chat-width flex-col gap-row-gap [&>*:has([data-slot=start-screen-mark])]:order-first">
        <div className="mb-section-gap flex flex-col items-center gap-row-gap text-center">
          <h1 className="text-heading-24 text-text-primary">{title}</h1>
          {description !== undefined && <p className="text-copy-14 text-text-secondary">{description}</p>}
        </div>
        {children}
        {suggestions.length > 0 && (
          <div className="mt-section-gap flex flex-col gap-row-gap">
            <span className="text-label-12 text-text-secondary">{suggestionsLabel}</span>
            <div className="grid grid-cols-2 gap-row-gap">
              {suggestions.map((one) => (
                <a
                  key={one.text}
                  href={one.href}
                  className={cn(
                    focusRing,
                    "flex min-w-0 flex-col gap-inset rounded-control-lg bg-surface-ground px-panel-padding py-inset-wide shadow-small transition-colors ease-fade hover:bg-surface-hover",
                  )}
                >
                  {one.group !== undefined && <span className="text-label-12 text-text-secondary">{one.group}</span>}
                  <span className="text-copy-14 text-text-primary">{one.text}</span>
                </a>
              ))}
            </div>
          </div>
        )}
        {status !== undefined && (
          <div className="mt-section-gap flex items-center justify-center gap-row-gap text-label-12 text-text-secondary">
            {status}
          </div>
        )}
      </div>
    </div>
  );
}

/** One step of a flow; `current` marks the one shown. */
export type FlowStep = { readonly label: string; readonly href?: string | undefined; readonly current?: boolean };

/**
 * The header of a full-page flow (a new workspace, a first run): the mark (`children`) and title, the steps, and a
 * close button that keeps the draft.
 */
export function FlowHeader({
  title,
  steps = [],
  closeHref,
  closeLabel = "Close and keep the draft",
  children,
  className,
}: {
  readonly title: ReactNode;
  readonly steps?: readonly FlowStep[];
  readonly closeHref?: string;
  readonly closeLabel?: string;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  return (
    <header
      data-slot="flow-header"
      className={cn("flex h-shell-header items-center gap-section-gap px-panel-padding text-text-primary", className)}
    >
      <span className="flex items-center gap-row-gap">
        {children}
        <span className="text-label-14">{title}</span>
      </span>
      {steps.length > 0 && (
        <ol aria-label="Steps" className="mx-auto flex items-center gap-row-gap">
          {steps.map((step, index) => (
            <li key={step.label} aria-current={step.current ? "step" : undefined} className="flex items-center gap-row-gap">
              <a href={step.href} className={cn(focusRing, "flex items-center gap-inline-gap rounded-control")}>
                <span
                  className={cn(
                    "flex size-control-xs items-center justify-center rounded-pill text-label-12",
                    step.current ? "bg-accent-default text-text-on-accent" : "border border-line-strong text-text-secondary",
                  )}
                >
                  {index + 1}
                </span>
                <span className={cn("text-label-13", step.current ? "text-text-primary" : "text-text-secondary")}>
                  {step.label}
                </span>
              </a>
              {index < steps.length - 1 && <span aria-hidden className="h-hairline-width w-control-height bg-line-subtle" />}
            </li>
          ))}
        </ol>
      )}
      <a
        href={closeHref}
        aria-label={closeLabel}
        className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), steps.length === 0 && "ml-auto")}
      >
        <XIcon aria-hidden />
      </a>
    </header>
  );
}

/** One workspace in the list: its name, where it lives, and a note (when it was opened, a warning). */
export type WorkspaceEntry = {
  readonly title: string;
  readonly detail?: string;
  readonly meta?: string;
  readonly href?: string | undefined;
  readonly current?: boolean;
};

/**
 * The list of workspaces the switch opens: a field to find one (`searchPlaceholder`), groups of rows (pinned, recent),
 * then actions (`children`) at the foot.
 */
export function WorkspaceMenu({
  groups,
  searchPlaceholder,
  children,
  className,
}: {
  readonly groups: readonly { readonly label: string; readonly entries: readonly WorkspaceEntry[] }[];
  readonly searchPlaceholder?: string;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      data-slot="workspace-menu"
      className={cn(
        "flex w-popover-width flex-col overflow-hidden rounded-overlay border border-line-subtle bg-surface-overlay shadow-menu",
        className,
      )}
    >
      {searchPlaceholder !== undefined && (
        <div className="border-b border-line-subtle p-inset">
          <Input placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
        </div>
      )}
      <div className="flex flex-col gap-hairline-width p-inset">
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col">
            <span className="px-inset py-inset-tight text-label-12 text-text-tertiary">{group.label}</span>
            {group.entries.map((entry) => (
              <a
                key={entry.title}
                href={entry.href}
                aria-current={entry.current ? "page" : undefined}
                className={cn(
                  focusRing,
                  "flex items-center gap-row-gap rounded-control px-inset py-inset-tight transition-colors ease-fade hover:bg-surface-hover aria-[current=page]:bg-surface-selected",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-13 text-text-primary">{entry.title}</span>
                  {entry.detail !== undefined && (
                    <span className="truncate text-label-12-mono text-text-secondary">{entry.detail}</span>
                  )}
                </span>
                {entry.meta !== undefined && <span className="text-label-12 text-text-tertiary">{entry.meta}</span>}
              </a>
            ))}
          </div>
        ))}
      </div>
      {children && <div className="flex flex-col border-t border-line-subtle p-inset">{children}</div>}
    </div>
  );
}
