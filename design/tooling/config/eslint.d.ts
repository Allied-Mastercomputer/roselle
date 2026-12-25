import type { Linter, Rule } from "eslint";

/** The lint rules of the harness apps that no published plugin has. */
export declare const local: { meta: { name: string }; rules: Record<string, Rule.RuleModule> };

/** The ESLint config of a harness app at `root`; `featureEdges` names the features each feature may import. */
export declare function harnessApp(options: {
  root: string;
  featureEdges?: Readonly<Record<string, readonly string[]>>;
}): Linter.Config[];
