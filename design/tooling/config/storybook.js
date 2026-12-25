/**
 * The Storybook config of a harness web package: its stories under `src`, the accessibility panel, no telemetry. The
 * build itself is the package's `vite.config.ts` (the shared Vite preset). `allow` adds folders the dev server may
 * read, such as the checkout a linked shared package lives in.
 */
export function harnessStorybook({ allow = [] } = {}) {
  return {
    framework: "@storybook/react-vite",
    stories: ["../src/**/*.stories.@(ts|tsx)"],
    addons: ["@storybook/addon-a11y"],
    core: { disableTelemetry: true },
    viteFinal(vite) {
      if (allow.length === 0) return vite;
      const fs = vite.server?.fs ?? {};
      return { ...vite, server: { ...vite.server, fs: { ...fs, allow: [...(fs.allow ?? []), ...allow] } } };
    },
  };
}
