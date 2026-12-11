import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Toaster } from "@allied/ui/sonner";
import { useEffect } from "react";
import { toast } from "sonner";

const meta: Meta = { title: "Components/Toaster", component: Toaster };
export default meta;

function Toasts() {
  useEffect(() => {
    // after the toaster has mounted and subscribed
    const timer = setTimeout(() => {
      toast("Chapter saved");
      toast.success("Review done: no findings");
      toast.error("The model did not answer");
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  return <Button onClick={() => toast("Another toast")}>Toast</Button>;
}

/** Plain, success and error toasts on the tokens. */
export const Kinds: StoryObj = {
  render: () => (
    <>
      <Toaster expand />
      <Toasts />
    </>
  ),
};
