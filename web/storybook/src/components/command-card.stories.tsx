import type { Meta, StoryObj } from "@storybook/react-vite";
import { CommandCard } from "@allied/ui/command-card";

const meta: Meta = { title: "Components/CommandCard", component: CommandCard };
export default meta;

const esc = String.fromCharCode(27);
const passed = `${esc}[32m✓${esc}[0m refunds/batch.test.ts (4 tests) 38ms
${esc}[32m✓${esc}[0m refunds/ledger.test.ts (7 tests) 51ms

 Test Files  ${esc}[1m${esc}[32m2 passed${esc}[0m (2)
      Tests  ${esc}[1m${esc}[32m11 passed${esc}[0m (11)`;
const failed = `${esc}[31m✗${esc}[0m refunds/batch.test.ts > runBatch > retries five times
  AssertionError: expected 3 to be 5
    at batch.test.ts:42:18`;

/** A command that passed, opened on what it printed. */
export const Passed: StoryObj = {
  render: () => (
    <CommandCard command="pnpm test refunds" status="success" duration="1.2s" output={passed} outputLabel="Command output" copyLabel="Copy command" onRerun={() => undefined} defaultOpen className="max-w-chat-width" />
  ),
};

/** A command that failed shows its exit code. */
export const Failed: StoryObj = {
  render: () => (
    <CommandCard command="pnpm test refunds/batch.test.ts" status="error" exitCode={1} duration="0.8s" output={failed} outputLabel="Command output" copyLabel="Copy command" onRerun={() => undefined} className="max-w-chat-width" />
  ),
};

/** Still running, nothing printed yet. */
export const Running: StoryObj = {
  render: () => <CommandCard command="cargo build --release" status="running" outputLabel="Command output" copyLabel="Copy command" className="max-w-chat-width" />,
};
