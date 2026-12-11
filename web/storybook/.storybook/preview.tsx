import type { Decorator, Preview } from "@storybook/react-vite";
import { themes } from "@allied/tokens";
import "./preview.css";

/** Puts the toolbar's theme, mode and density on the document root, the way an app does. */
const withLook: Decorator = (Story, context) => {
  const { theme, mode, density } = context.globals as { theme: string; mode: string; density: string };
  const root = document.documentElement;
  if (theme === "neutral") delete root.dataset.theme;
  else root.dataset.theme = theme;
  root.classList.toggle("dark", mode === "dark");
  if (density === "compact") root.dataset.density = "compact";
  else delete root.dataset.density;
  return <Story />;
};

const preview: Preview = {
  decorators: [withLook],
  globalTypes: {
    theme: {
      description: "Shared theme",
      toolbar: { title: "Theme", icon: "paintbrush", items: [...themes], dynamicTitle: true },
    },
    mode: {
      description: "Light or dark ground",
      toolbar: { title: "Mode", icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
    density: {
      description: "Spacing density",
      toolbar: { title: "Density", icon: "component", items: ["comfortable", "compact"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "neutral", mode: "light", density: "comfortable" },
  parameters: {
    layout: "padded",
    backgrounds: { disable: true },
    a11y: { test: "error" },
  },
};

export default preview;
