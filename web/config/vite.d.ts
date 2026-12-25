import type { PluginOption } from "vite";
import type { ViteUserConfig } from "vitest/config";

/** The shared web packages, served as source by the dev server. */
export declare const sourcePackages: readonly string[];
/** Packages a linked shared package imports, resolved once from the package being built. */
export declare const linkedPeers: readonly string[];

/** The Vite and Vitest config of a harness web package at `root`, with its own `plugins`; `host` is a running host to serve `/api` from. */
export declare function harnessVite(options: {
  root: string;
  plugins?: PluginOption[];
  host?: string | undefined;
}): ViteUserConfig;