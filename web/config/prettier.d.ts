import type { Config } from "prettier";

/** The Prettier config of a harness web package at `root`; `stylesheet` is its Tailwind entry, from `root`. */
export declare function harnessPrettier(root: string, options?: { stylesheet?: string }): Config;
