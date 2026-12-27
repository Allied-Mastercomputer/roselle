import { RotateCcwIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { Badge } from "../shared/badge";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

// The parts a settings screen is made of when values come in layers: which layer set a value, where the layers are
// kept, one runner of model steps, the routes of a profile, and a setting that starts a program. Every text comes
// from the app, so the parts carry no language and no name of a layer, a runner or a route.

/**
 * The layer that set a value, beside its control. With `onReset` a button hands the value back to the layer below;
 * `resetLabel` is its text and `resetHint` says to which layer.
 */
export function SettingsLayerBadge({
  children,
  onReset,
  resetLabel = "Reset",
  resetHint,
  disabled = false,
  className,
}: {
  readonly children: ReactNode;
  readonly onReset?: (() => void) | undefined;
  readonly resetLabel?: string;
  readonly resetHint?: string | undefined;
  readonly disabled?: boolean;
  readonly className?: string;
}) {
  return (
    <span data-slot="settings-layer-badge" className={cn("inline-flex shrink-0 items-center gap-inline-gap", className)}>
      <span className="rounded-check border border-line-subtle px-inset font-mono text-label-12-mono whitespace-nowrap text-text-secondary">
        {children}
      </span>
      {onReset && (
        <Button variant="ghost" size="sm" aria-label={resetHint} title={resetHint} disabled={disabled} onClick={onReset}>
          <RotateCcwIcon aria-hidden />
          {resetLabel}
        </Button>
      )}
    </span>
  );
}

/** One layer of the settings: its name, where it is kept, what it is for, and something to know about it. */
export interface SettingsLayer {
  readonly id: string;
  readonly name: string;
  /** The file, or what stands for one ("built in"). */
  readonly place: string;
  readonly about?: string | undefined;
  readonly note?: string | undefined;
}

/**
 * The layers settings are read from, lowest first: a later one wins. The names share a column as wide as the longest
 * of them; in a narrow place each stands above where its layer is kept.
 */
export function SettingsLayers({ layers, className }: { readonly layers: readonly SettingsLayer[]; readonly className?: string }) {
  return (
    <div data-slot="settings-layers" className={cn("@container", className)}>
      <ol className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-row-gap divide-y divide-line-subtle @md:grid-cols-[auto_auto_minmax(0,1fr)]">
        {layers.map((layer, index) => (
          <li key={layer.id} className="col-span-full grid grid-cols-subgrid items-baseline gap-y-inline-gap py-inset">
            <span aria-hidden className="w-icon text-label-12 text-text-tertiary tabular-nums">
              {index + 1}
            </span>
            <span className="flex">
              <SettingsLayerBadge>{layer.name}</SettingsLayerBadge>
            </span>
            <span className="col-start-2 flex flex-col gap-inline-gap @md:col-start-3">
              <span className="font-mono text-label-13-mono break-all text-text-primary">{layer.place}</span>
              {layer.about !== undefined && <span className="text-copy-13 text-text-secondary">{layer.about}</span>}
              {layer.note !== undefined && <span className="text-copy-13 text-status-warning-fg">{layer.note}</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One setting of a runner: its key, its value, the layer it comes from, and a warning ("needs trust"). */
export interface RunnerFact {
  readonly name: string;
  readonly value: string;
  readonly layer?: string | undefined;
  readonly warning?: string | undefined;
}

/**
 * One runner of model steps: its name and kind, the layers that define it, whether it runs (`status`), the model of
 * each alias, its settings, and what can be done to it (`actions`). `children` is what an action came to.
 */
export function RunnerCard({
  name,
  kind,
  layer,
  status,
  description,
  models = [],
  facts = [],
  actions,
  children,
  className,
}: {
  readonly name: string;
  readonly kind: string;
  readonly layer?: string | undefined;
  readonly status?: ReactNode;
  readonly description?: ReactNode;
  readonly models?: readonly { readonly alias: string; readonly model: string; readonly layer?: string | undefined }[];
  readonly facts?: readonly RunnerFact[];
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  return (
    <article
      data-slot="runner-card"
      aria-label={name}
      className={cn("@container flex flex-col gap-row-gap rounded-control-lg border border-line-subtle p-inset-wide", className)}
    >
      <header className="flex flex-wrap items-center gap-row-gap">
        <span className="font-mono text-label-13-mono text-text-primary">{name}</span>
        <Badge variant="outline" size="sm">
          {kind}
        </Badge>
        {status}
        <span className="ml-auto flex items-center gap-inline-gap">
          {layer !== undefined && <SettingsLayerBadge>{layer}</SettingsLayerBadge>}
          {actions}
        </span>
      </header>
      {description !== undefined && <p className="text-copy-13 text-text-secondary">{description}</p>}
      {models.length > 0 && (
        <ul className="flex flex-wrap gap-row-gap">
          {models.map(({ alias, model, layer: from }) => (
            <li
              key={alias}
              className="flex items-center gap-inline-gap rounded-pill bg-surface-raised px-inset text-label-12 text-text-secondary"
            >
              {alias}
              <span aria-hidden>→</span>
              <span className="font-mono text-label-12-mono text-text-primary">{model}</span>
              {from !== undefined && <span className="font-mono text-label-12-mono">{from}</span>}
            </li>
          ))}
        </ul>
      )}
      {facts.length > 0 && (
        <dl className="flex flex-col gap-row-gap @md:gap-inline-gap">
          {facts.map((fact) => (
            <div key={fact.name} className="flex flex-col gap-hairline-width @md:flex-row @md:items-center @md:gap-row-gap">
              <dt className="truncate font-mono text-label-12-mono text-text-secondary @md:w-column-label @md:shrink-0" title={fact.name}>
                {fact.name}
              </dt>
              <dd className="flex min-w-0 flex-wrap items-center gap-row-gap @md:flex-1">
                <span className="min-w-0 font-mono text-label-12-mono break-all text-text-primary">{fact.value}</span>
                {fact.warning !== undefined && (
                  <Badge variant="warning" size="sm">
                    {fact.warning}
                  </Badge>
                )}
                {fact.layer !== undefined && <SettingsLayerBadge className="ml-auto">{fact.layer}</SettingsLayerBadge>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </article>
  );
}

/** Where one alias of a profile goes. */
export interface ProfileRoute {
  readonly alias: string;
  readonly runner: string;
  /** The runner's kind. */
  readonly runsOn?: string | undefined;
  readonly model: string;
  /** Which setting the model came from. */
  readonly modelFrom?: string | undefined;
  /** The runners tried after the first, in order. */
  readonly fallbacks: readonly string[];
  readonly layer?: string | undefined;
}

/** The column titles of a `ProfileTable`; `layer` is read out only. */
export interface ProfileColumns {
  readonly alias: string;
  readonly runner: string;
  readonly runsOn: string;
  readonly model: string;
  readonly fallbacks: string;
  readonly layer: string;
}

/** The routes of one profile: each alias with its runner, model, fallbacks and the layer that set it. */
export function ProfileTable({
  label,
  columns,
  routes,
  className,
}: {
  /** The table's name for screen readers. */
  readonly label: string;
  readonly columns: ProfileColumns;
  readonly routes: readonly ProfileRoute[];
  readonly className?: string;
}) {
  return (
    <Table aria-label={label} className={className}>
      <TableHeader>
        <TableRow>
          <TableHead>{columns.alias}</TableHead>
          <TableHead>{columns.runner}</TableHead>
          <TableHead>{columns.runsOn}</TableHead>
          <TableHead>{columns.model}</TableHead>
          <TableHead>{columns.fallbacks}</TableHead>
          <TableHead>
            <span className="sr-only">{columns.layer}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {routes.map((route) => (
          <TableRow key={route.alias} className="*:align-top">
            <TableCell className="font-mono text-label-12-mono">{route.alias}</TableCell>
            <TableCell className="font-mono text-label-12-mono">{route.runner}</TableCell>
            <TableCell>{route.runsOn}</TableCell>
            <TableCell>
              <span className="font-mono text-label-12-mono">{route.model}</span>
              {route.modelFrom !== undefined && <div className="text-copy-13 text-text-secondary">{route.modelFrom}</div>}
            </TableCell>
            <TableCell className="font-mono text-label-12-mono">
              {route.fallbacks.length === 0 ? "—" : route.fallbacks.join(", ")}
            </TableCell>
            <TableCell>{route.layer !== undefined && <SettingsLayerBadge>{route.layer}</SettingsLayerBadge>}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/**
 * One setting that starts a program, as the files write it: its key, layer, value and file, and what happens while
 * it is skipped.
 */
export function TrustRow({
  setting,
  layer,
  value,
  file,
  skipped,
  className,
}: {
  readonly setting: string;
  readonly layer: string;
  readonly value: string;
  readonly file: string;
  readonly skipped?: string | undefined;
  readonly className?: string;
}) {
  return (
    <div data-slot="trust-row" className={cn("flex flex-col gap-inline-gap border-t border-line-subtle py-inset-wide first:border-t-0", className)}>
      <div className="flex items-center gap-row-gap">
        <span className="min-w-0 font-mono text-label-13-mono break-all text-text-primary">{setting}</span>
        <SettingsLayerBadge>{layer}</SettingsLayerBadge>
      </div>
      <code className="rounded-control bg-surface-sunken p-inset font-mono text-copy-13-mono break-all text-text-primary">{value}</code>
      <span className="font-mono text-label-12-mono break-all text-text-secondary">{file}</span>
      {skipped !== undefined && <span className="text-copy-13 text-text-secondary">{skipped}</span>}
    </div>
  );
}