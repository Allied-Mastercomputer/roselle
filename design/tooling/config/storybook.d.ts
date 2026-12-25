import type { StorybookConfig } from "@storybook/react-vite";

/** The Storybook config of a harness web package; `allow` adds folders the dev server may read. */
export declare function harnessStorybook(options?: { allow?: readonly string[] }): StorybookConfig;
