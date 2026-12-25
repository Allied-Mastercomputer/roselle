import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhoneToast } from "@allied/ui/phone/phone-toast";
import { Button } from "@allied/ui/button";

const meta: Meta = { title: "Phone/PhoneToast", component: PhoneToast };
export default meta;

/** Done, with a way back, and failed. */
export const Results: StoryObj = {
  render: () => (
    <div data-layer="phone" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <div className="flex flex-col gap-section-gap py-inset">
        <PhoneToast
          action={
            <Button variant="ghost" size="sm">
              Undo
            </Button>
          }
        >
          Order 1177 is archived
        </PhoneToast>
        <PhoneToast status="error">The message was not sent</PhoneToast>
      </div>
    </div>
  ),
};
