import { colors, cssVar, type TokenPath } from "@allied/tokens";
import { useEffect, useRef, useState } from "react";

/** Every token path under a prefix, in source order. */
export function tokensUnder(prefix: string): TokenPath[] {
  return (Object.keys(cssVar) as TokenPath[]).filter((path) => path.startsWith(prefix));
}

let declared: string[] | undefined;

/** Every custom property the token style sheets declare, read once from the document. */
function declaredVars(): string[] {
  if (declared) return declared;
  const names = new Set<string>();
  const visit = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        for (const name of Array.from(rule.style)) if (name.startsWith("--am-")) names.add(name);
      } else if ("cssRules" in rule) visit((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules);
    } catch {
      // a sheet from another origin cannot be read
    }
  }
  declared = [...names];
  return declared;
}

/** The parts of a composite token (`--am-typography-display-font-size`…), by part name. */
export function partsOf(variable: string): string[] {
  return declaredVars()
    .filter((name) => name.startsWith(`${variable}-`))
    .map((name) => name.slice(variable.length + 1));
}

/** The computed value of a token on the current theme, mode and density; read after each render. */
function useComputed(path: TokenPath): [React.RefObject<HTMLDivElement | null>, string] {
  const ref = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  useEffect(() => {
    if (!ref.current) return;
    const style = getComputedStyle(ref.current);
    const own = style.getPropertyValue(cssVar[path]).trim();
    const parts = own ? [] : partsOf(cssVar[path]);
    setValue(own || parts.map((part) => `${part}: ${style.getPropertyValue(`${cssVar[path]}-${part}`).trim()}`).join("; "));
  });
  return [ref, value];
}

function Row({ path, sample }: { path: TokenPath; sample: (variable: string) => React.ReactNode }) {
  const [ref, value] = useComputed(path);
  return (
    <div ref={ref} className="flex items-center gap-section-gap border-b border-border py-padding-y">
      <div className="w-field-width shrink-0">{sample(`var(${cssVar[path]})`)}</div>
      <div className="flex min-w-0 flex-col">
        <code className="font-mono text-code">{path}</code>
        <code className="font-mono text-caption text-muted-foreground">
          {cssVar[path]} = {value || "—"}
        </code>
      </div>
    </div>
  );
}

/** A list of tokens, each drawn by `sample` from its `var(--am-…)`. */
export function TokenList({ prefix, sample }: { prefix: string; sample: (variable: string) => React.ReactNode }) {
  const paths = tokensUnder(prefix);
  return (
    <div className="flex flex-col">
      {paths.map((path) => (
        <Row key={path} path={path} sample={sample} />
      ))}
    </div>
  );
}

export const swatch = (variable: string) => (
  <div className="h-control-sm w-full rounded-control border border-border" style={{ background: variable }} />
);

/** The semantic colour roles, grouped by their first segment (surface, text, status…). */
export function ColorRoles() {
  const groups = new Map<string, string[]>();
  for (const role of Object.keys(colors.light)) {
    const [group = role] = role.split(".");
    groups.set(group, [...(groups.get(group) ?? []), role]);
  }
  return (
    <div className="flex flex-col gap-region-gap">
      {[...groups].map(([group, roles]) => (
        <section key={group} className="flex flex-col gap-row-gap">
          <h2 className="text-heading">{group}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-stack-gap">
            {roles.map((role) => (
              <RoleSwatch key={role} role={role} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function RoleSwatch({ role }: { role: string }) {
  const path = `color.${role}` as TokenPath;
  const known = path in cssVar;
  const [ref, value] = useComputed(known ? path : ("color.surface.ground" as TokenPath));
  return (
    <div ref={ref} className="flex flex-col gap-inline-gap">
      <div
        className="h-control-lg rounded-control border border-border"
        style={{ background: known ? `var(${cssVar[path]})` : undefined }}
      />
      <code className="font-mono text-caption">{role}</code>
      <code className="font-mono text-caption text-muted-foreground">{known ? value : "no web variable"}</code>
    </div>
  );
}
