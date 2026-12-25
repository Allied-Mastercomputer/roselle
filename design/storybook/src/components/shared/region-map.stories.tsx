import type { Meta, StoryObj } from "@storybook/react-vite";
import { Region, RegionDot, RegionItem, RegionMap } from "@allied/ui/region-map";

const meta: Meta = { title: "Shared/Data/RegionMap", component: RegionMap };
export default meta;

/** A map of three parts, the last one with nothing written about it, and the marks that name them elsewhere. */
export const Parts: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-section-gap">
      <RegionMap>
        <Region index={0} title="Refunds" detail="3 pages" share={0.75} shareLabel="3 of 4 pages">
          <RegionItem trailing={18}>Refund request</RegionItem>
          <RegionItem trailing={9}>Refund window</RegionItem>
        </Region>
        <Region index={1} title="Payments" detail="1 page" share={0.5} shareLabel="1 of 2 pages">
          <RegionItem trailing={26}>Charges</RegionItem>
        </Region>
        <Region index={2} title="Notices" detail="no page yet" empty />
      </RegionMap>
      <p className="flex items-center gap-row-gap text-label-13 text-text-primary">
        <RegionDot index={0} /> Refunds
        <RegionDot index={1} /> Payments
      </p>
    </div>
  ),
};
