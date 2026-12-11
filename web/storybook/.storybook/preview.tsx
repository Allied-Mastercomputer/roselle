import type { Preview } from "@storybook/react-vite";
import { lookGlobalTypes, lookInitialGlobals, withLook } from "@allied/workshop/look";
import "./preview.css";

const preview: Preview = {
  decorators: [withLook],
  globalTypes: lookGlobalTypes(),
  initialGlobals: lookInitialGlobals(),
  parameters: {
    layout: "padded",
    backgrounds: { disable: true },
    a11y: { test: "error" },
  },
};

export default preview;
