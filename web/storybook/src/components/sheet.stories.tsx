import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@allied/ui/sheet";

const meta: Meta = { title: "Components/Sheet", component: Sheet };
export default meta;

const sheet = (side: "right" | "left" | "top" | "bottom") => (
  <Sheet defaultOpen>
    <SheetTrigger asChild>
      <Button variant="outline">Open</Button>
    </SheetTrigger>
    <SheetContent side={side} closeLabel="Close">
      <SheetHeader>
        <SheetTitle>Settings</SheetTitle>
        <SheetDescription>Model, theme and keys for this book.</SheetDescription>
      </SheetHeader>
      <SheetFooter>
        <SheetClose asChild>
          <Button>Done</Button>
        </SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
);

export const Right: StoryObj = { render: () => sheet("right") };
export const Left: StoryObj = { render: () => sheet("left") };
export const Bottom: StoryObj = { render: () => sheet("bottom") };
