import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";

/**
 * Peers of the linked `@allied/ui` and `@allied/workshop`: resolved from this package, since linked sources have no
 * node_modules of their own.
 */
const linkedPeers = ["@allied/tokens", "react", "react-dom", "radix-ui", "class-variance-authority", "clsx", "tailwind-merge", "lucide-react", "cmdk", "sonner", "streamdown", "@streamdown/cjk"];

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y"],
  core: { disableTelemetry: true },
  async viteFinal(vite) {
    vite.plugins = [...(vite.plugins ?? []), tailwindcss()];
    vite.resolve = { ...vite.resolve, dedupe: [...(vite.resolve?.dedupe ?? []), ...linkedPeers] };
    vite.server = { ...vite.server, fs: { allow: [fileURLToPath(new URL("../..", import.meta.url))] } };
    return vite;
  },
};

export default config;
