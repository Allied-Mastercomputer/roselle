import type { Decorator } from "@storybook/react-vite";
import { themes } from "@allied/tokens";

/** The token layers an app may run in; `none` is the core alone. */
const layers = ["none", "workspace", "mobile"] as const;

/** Puts the toolbar's theme, mode, density and layer on the document root, the way an app does. */
export const withLook: Decorator = (Story, context) => {
  const { theme, mode, density, layer } = context.globals as {
    theme: string;
    mode: string;
    density: string;
    layer?: string;
  };
  const root = document.documentElement;
  if (theme === "neutral") delete root.dataset.theme;
  else root.dataset.theme = theme;
  root.classList.toggle("dark", mode === "dark");
  if (density === "compact") root.dataset.density = "compact";
  else delete root.dataset.density;
  if (layer === undefined || layer === "none") delete root.dataset.layer;
  else root.dataset.layer = layer;
  return <Story />;
};

/**
 * The toolbar switches: a shared theme (an app adds its own names to `extraThemes`), light or dark, the density and
 * the token layer the app runs in.
 */
export function lookGlobalTypes(extraThemes: readonly string[] = []) {
  return {
    theme: {
      description: "Theme",
      toolbar: { title: "Theme", icon: "paintbrush" as const, items: [...extraThemes, ...themes], dynamicTitle: true },
    },
    mode: {
      description: "Light or dark ground",
      toolbar: { title: "Mode", icon: "mirror" as const, items: ["light", "dark"], dynamicTitle: true },
    },
    density: {
      description: "Spacing density",
      toolbar: { title: "Density", icon: "component" as const, items: ["comfortable", "compact"], dynamicTitle: true },
    },
    layer: {
      description: "Token layer",
      toolbar: { title: "Layer", icon: "stacked" as const, items: [...layers], dynamicTitle: true },
    },
  };
}

/**
 * Stores the toolbar's look under `storageKey` (as `{ theme, mode, density }`), where an app's theme settings read it,
 * so an app rendered whole keeps the look its story is shown in.
 */
export function withStoredLook(storageKey: string): Decorator {
  return (Story, context) => {
    const { theme, mode, density } = context.globals as { theme: string; mode: string; density: string };
    localStorage.setItem(storageKey, JSON.stringify({ theme, mode, density }));
    return <Story />;
  };
}

/** The look a story opens in; `theme` is the app's default theme and `layer` its token layer. */
export const lookInitialGlobals = (theme = "neutral", layer = "workspace") => ({
  theme,
  mode: "light",
  density: "comfortable",
  layer,
});
