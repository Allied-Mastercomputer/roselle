import type { Meta, StoryObj } from "@storybook/react-vite";
import { MobileToast } from "@allied/ui/mobile/mobile-toast";
import { Button } from "@allied/ui/button";

const meta: Meta = { title: "Mobile/MobileToast", component: MobileToast };
export default meta;

/** Done, with a way back, and failed. */
export const Results: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <div className="flex flex-col gap-section-gap py-inset">
        <MobileToast
          action={
            <Button variant="ghost" size="sm">
              Undo
            </Button>
          }
        >
          Order 1177 is archived
        </MobileToast>
        <MobileToast status="error">The message was not sent</MobileToast>
      </div>
    </div>
  ),
};
