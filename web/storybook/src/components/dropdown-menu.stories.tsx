import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@allied/ui/dropdown-menu";

const meta: Meta = { title: "Components/DropdownMenu", component: DropdownMenu };
export default meta;

/** Every item kind, open. */
export const Open: StoryObj = {
  render: () => (
    <DropdownMenu defaultOpen modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Chapter</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-menu-width">
        <DropdownMenuLabel>Chapter 12</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            Rename<DropdownMenuShortcut>F2</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Volume 1</DropdownMenuItem>
              <DropdownMenuItem>Volume 2</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked>Show findings</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem>Show notes</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value="draft">
          <DropdownMenuRadioItem value="draft">Draft</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="done">Done</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
