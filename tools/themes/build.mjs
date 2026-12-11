// Derives the shared theme files (crates/am-tokens-gen/tokens/themes/<name>.{light,dark}.tokens.json) from the
// published palettes in palettes/ and the one role map in roles.json. The files are committed; run this after a
// palette or the map changes, then bless the generated outputs.
//
//   node tools/themes/build.mjs

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const crate = join(here, "../../crates/am-tokens-gen");
const roles = JSON.parse(readFileSync(join(here, "roles.json"), "utf8"));
const base = JSON.parse(readFileSync(join(crate, "tokens/semantic/color.tokens.json"), "utf8"));

// ---- colour maths: sRGB hex, OKLab mixing, WCAG contrast -------------------------------------------------------

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => "#" + rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("");
const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const unlin = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function toOklab(hex) {
  const [r, g, b] = toRgb(hex).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return toHex([
    unlin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    unlin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    unlin(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]);
}
const mix = (a, b, t) => {
  const [x, y] = [toOklab(a), toOklab(b)];
  return fromOklab(x.map((v, i) => v + (y[i] - v) * t));
};
const withL = (hex, L) => {
  const [, a, b] = toOklab(hex);
  return fromOklab([L, a, b]);
};
const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// ---- expressions: a slot, a hex, mix(a,b,t), lighten(a,t), alpha(a,t) --------------------------------------------

function splitArgs(text) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")") depth--;
    else if (text[i] === "," && depth === 0) {
      out.push(text.slice(from, i));
      from = i + 1;
    }
  }
  out.push(text.slice(from));
  return out.map((s) => s.trim());
}

function evaluate(text, slots, ground) {
  const call = /^(\w+)\((.*)\)$/.exec(text);
  if (call) {
    const args = splitArgs(call[2]);
    const colour = (i) => evaluate(args[i], slots, ground).hex;
    switch (call[1]) {
      case "mix": return { hex: mix(colour(0), colour(1), Number(args[2])) };
      case "lighten": {
        const light = luminance(slots.bg0) > luminance(slots.fg1) ? slots.bg0 : slots.fg1;
        return { hex: mix(colour(0), light, Number(args[1])) };
      }
      case "alpha": return { hex: colour(0), alpha: Number(args[1]) };
      default: throw new Error("unknown function " + text);
    }
  }
  if (text.startsWith("#")) return { hex: text.toLowerCase() };
  if (!(text in slots)) throw new Error("unknown slot " + text);
  return { hex: slots[text], slot: text };
}

function resolveSlots(spec) {
  const slots = {};
  const pending = { ...spec };
  for (let guard = 0; Object.keys(pending).length && guard < 10; guard++) {
    for (const [name, text] of Object.entries(pending)) {
      try {
        slots[name] = evaluate(text, slots).hex;
        delete pending[name];
      } catch {
        /* a slot it needs is not resolved yet */
      }
    }
  }
  if (Object.keys(pending).length) throw new Error("unresolved slots " + Object.keys(pending));
  return slots;
}

// ---- terminal values ---------------------------------------------------------------------------------------------

const CUBE = [0, 95, 135, 175, 215, 255];
function xterm256(hex) {
  const target = toRgb(hex);
  let best = [Infinity, 16];
  for (let i = 16; i < 256; i++) {
    const rgb = i < 232 ? [CUBE[Math.floor((i - 16) / 36)], CUBE[Math.floor((i - 16) / 6) % 6], CUBE[(i - 16) % 6]] : Array(3).fill(8 + (i - 232) * 10);
    const d = rgb.reduce((s, c, k) => s + (c - target[k]) ** 2, 0);
    if (d < best[0]) best = [d, i];
  }
  return best[1];
}

// ---- the contrast pairs the base set declares ----------------------------------------------------------------------

const MIN = { body: 4.5, large: 3, ui: 3 };
const pairs = {};
(function collect(node, path) {
  if (node && typeof node === "object" && "$value" in node) {
    const list = node.$extensions?.allied?.contrast;
    if (list) pairs[path] = list.map((p) => ({ on: p.on.replace(/^color\./, ""), min: MIN[p.level] }));
    return;
  }
  for (const [k, v] of Object.entries(node ?? {})) if (!k.startsWith("$")) collect(v, path ? path + "." + k : k);
})(base.color, "");

const PALETTE_ROLES = new Set(
  "surface.ground surface.raised surface.selected surface.active surface.overlay surface.highlight text.primary text.secondary text.tertiary text.section text.gloss line.subtle line.strong line.input accent.default accent.strong status.waiting.fg status.running.fg status.success.fg status.danger.fg status.warning.fg status.info.fg diff.add diff.del diff.add-word diff.del-word gutter.block gutter.warn gutter.stale wordmark.from wordmark.to wordmark.sheen".split(" "),
);

// ---- one ground of one theme ---------------------------------------------------------------------------------------

function ground(spec, which) {
  const slots = resolveSlots(spec);
  const values = {};
  for (const [role, expression] of Object.entries(roles)) {
    const text = typeof expression === "string" ? expression : expression[which];
    values[role] = evaluate(text, slots, which);
  }
  // the declared pairs: move the foreground along lightness, the smallest step that passes every pair of the role
  const notes = [];
  for (let pass = 0; pass < 3; pass++) {
    const lastRoles = ["text.on-accent", "text.inverse"];
    const ordered = Object.entries(pairs).sort(([a], [b]) => lastRoles.includes(a) - lastRoles.includes(b));
    for (const [role, list] of ordered) {
      const own = values[role];
      const ok = (hex) => list.every((p) => contrast(hex, values[p.on].hex) >= p.min + 0.05);
      if (ok(own.hex)) continue;
      const L0 = toOklab(own.hex)[0];
      let found = null;
      for (let step = 1; step <= 200 && !found; step++) {
        for (const sign of [1, -1]) {
          const L = L0 + sign * step * 0.005;
          if (L < 0 || L > 1) continue;
          const hex = withL(own.hex, L);
          if (ok(hex)) {
            found = { hex, L, sign };
            break;
          }
        }
      }
      if (found) {
        notes.push(role + " " + (own.slot ?? "computed") + " lightness " + L0.toFixed(3) + " to " + found.L.toFixed(3));
        values[role] = { hex: found.hex };
        continue;
      }
      // no lightness of its own passes (text on an accent): move the colours it sits on instead
      for (const p of list.filter((q) => !/^(surface|diff|markdown|harness|agent)\./.test(q.on))) {
        const target = values[p.on];
        const T0 = toOklab(target.hex)[0];
        const targetOk = (hex) => contrast(hex, own.hex) >= p.min + 0.05 && (pairs[p.on] ?? []).every((q) => contrast(hex, values[q.on].hex) >= q.min + 0.05);
        let moved = null;
        for (let step = 1; step <= 200 && !moved; step++) {
          for (const sign of [1, -1]) {
            const L = T0 + sign * step * 0.005;
            if (L < 0 || L > 1) continue;
            const hex = withL(target.hex, L);
            if (targetOk(hex)) { moved = { hex, L }; break; }
          }
        }
        if (!moved) throw new Error(which + " " + role + ": nothing passes against " + p.on + " own=" + own.hex + " target=" + target.hex + " " + JSON.stringify((pairs[p.on] ?? []).map((q) => [q.on, values[q.on].hex, q.min])));
        notes.push(p.on + " " + (target.slot ?? "computed") + " lightness " + T0.toFixed(3) + " to " + moved.L.toFixed(3));
        values[p.on] = { hex: moved.hex };
      }
    }
  }
  return { slots, values, notes: [...new Set(notes)] };
}

const colour = (hex, alpha) => {
  const value = { colorSpace: "srgb", components: toRgb(hex).map((c) => Number((c / 255).toFixed(6))) };
  if (alpha !== undefined) value.alpha = alpha;
  return value;
};

function file(palette, which) {
  const { slots, values, notes } = ground(palette[which], which);
  const group = {
    $type: "color",
    $description:
      palette.title + " " + palette.variants + " (" + which + "). Colours as published by " + palette.notice +
      "; see THIRD-PARTY.md. Roles the declared contrast pairs moved: " + (notes.length ? notes.join("; ") : "none") + ".",
  };
  for (const [slot, hex] of Object.entries(slots)) group[slot] = { $value: colour(hex) };
  const semantic = { $type: "color" };
  for (const [role, value] of Object.entries(values)) {
    const token = {};
    const slotted = value.slot && !notes.some((n) => n.startsWith(role + " "));
    token.$value = value.alpha !== undefined ? colour(value.hex, value.alpha) : slotted ? "{primitive.color." + palette.name + "." + value.slot + "}" : colour(value.hex);
    if (PALETTE_ROLES.has(role)) token.$extensions = { allied: { term: { 256: xterm256(value.hex), true: value.hex.toUpperCase() } } };
    let at = semantic;
    const parts = role.split(".");
    for (const part of parts.slice(0, -1)) at = at[part] ??= {};
    at[parts.at(-1)] = token;
  }
  return { primitive: { color: { [palette.name]: group } }, color: semantic };
}

const outDir = join(crate, "tokens/themes");
for (const name of readdirSync(join(here, "palettes")).filter((f) => f.endsWith(".json"))) {
  const palette = JSON.parse(readFileSync(join(here, "palettes", name), "utf8"));
  for (const which of ["light", "dark"]) {
    writeFileSync(join(outDir, palette.name + "." + which + ".tokens.json"), JSON.stringify(file(palette, which), null, 2) + "\n");
  }
}
