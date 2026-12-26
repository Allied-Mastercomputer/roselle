import type { Meta, StoryObj } from "@storybook/react-vite";
import { Banner } from "@allied/ui/mobile/banner";
import { CloudOffIcon, DownloadIcon, WifiIcon } from "lucide-react";
import { Button } from "@allied/ui/button";

const meta: Meta = { title: "Mobile/Banner", component: Banner };
export default meta;

/** Reconnecting, out of reach, and an update. */
export const Tones: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <div className="flex flex-col gap-section-gap">
        <Banner tone="warning" icon={<WifiIcon aria-hidden />}>
          Reconnecting to the shop
        </Banner>
        <Banner
          tone="danger"
          icon={<CloudOffIcon aria-hidden />}
          action={
            <Button variant="ghost" size="sm">
              Try again
            </Button>
          }
        >
          The shop does not answer
        </Banner>
        <Banner icon={<DownloadIcon aria-hidden />}>An update is ready</Banner>
      </div>
    </div>
  ),
};
