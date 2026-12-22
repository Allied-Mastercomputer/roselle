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
      toast("Settings saved");
      toast.success("Scan done", { description: "2,412 files in 2 repositories." });
      toast.warning("The index is behind main by 14 commits", { action: { label: "Update", onClick: () => undefined } });
      toast.error("The model did not answer", { action: { label: "Retry", onClick: () => undefined } });
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  return <Button onClick={() => toast("Another toast")}>Toast</Button>;
}

/** Plain, success, warning with an action and error with an action. */
export const Kinds: StoryObj = {
  render: () => (
    <>
      <Toaster expand />
      <Toasts />
    </>
  ),
};
