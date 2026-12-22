import type { Meta, StoryObj } from "@storybook/react-vite";
import { TerminalOutput, TerminalPalette } from "@allied/ui/terminal-output";

const meta: Meta = { title: "Components/TerminalOutput", component: TerminalOutput };
export default meta;

const E = String.fromCharCode(27);
const out = [
  `${E}[1m${E}[32m   Compiling${E}[0m billing-service v0.4.1`,
  `${E}[1m${E}[33mwarning${E}[0m${E}[1m: unused variable: \`window\`${E}[0m`,
  `  ${E}[34m-->${E}[0m src/refunds/settle.rs:42:9`,
  `${E}[1m${E}[31merror[E0308]${E}[0m${E}[1m: mismatched types${E}[0m`,
  `test refunds::window_closes ... ${E}[32mok${E}[0m`,
  `test refunds::partial ... ${E}[31mFAILED${E}[0m`,
  `${E}[2mfinished in 0.42s${E}[0m  ${E}[35mmagenta${E}[0m ${E}[36mcyan${E}[0m ${E}[90mbright black${E}[0m ${E}[97mbright white${E}[0m`,
].join("\n");

/** Build output with its colours. */
export const BuildLog: StoryObj = { render: () => <TerminalOutput label="Build output" text={out} /> };

/** The sixteen colours of the current theme. */
export const Palette: StoryObj = { render: () => <TerminalPalette className="max-w-chat-width" /> };
