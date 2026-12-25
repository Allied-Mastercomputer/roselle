import type { Meta, StoryObj } from "@storybook/react-vite";
import { CommandDialog } from "@allied/ui/web/command-dialog";
import {
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@allied/ui/web/command";

const meta: Meta = { title: "Web/CommandDialog", component: CommandDialog };
export default meta;

/** The palette in its dialog, open. */
export const Open: StoryObj = {
  render: () => (
    <CommandDialog open onOpenChange={() => {}} title="Commands" closeLabel="Close">
      <CommandInput placeholder="Type a command" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="Book">
          <CommandItem>
            New chapter<CommandShortcut>Ctrl N</CommandShortcut>
          </CommandItem>
          <CommandItem>
            Open outline<CommandShortcut>Ctrl O</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Session">
          <CommandItem>Switch model</CommandItem>
          <CommandItem>Clear context</CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandFooter>
        <CommandHint keys={["↵"]}>open</CommandHint>
        <CommandHint keys={["↑", "↓"]}>move</CommandHint>
        <CommandHint keys={["Esc"]} className="ml-auto">
          close
        </CommandHint>
      </CommandFooter>
    </CommandDialog>
  ),
};
