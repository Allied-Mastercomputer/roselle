import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { CameraIcon, CircleDotIcon, ImagesIcon } from "@allied/ui/icons";
import { OrderList, type OrderItem } from "@allied/ui/desktop/order-list";

const meta: Meta = { title: "Desktop/OrderList", component: OrderList };
export default meta;

const all: readonly OrderItem[] = [
  { value: "picture", label: "Take a picture", icon: <CameraIcon aria-hidden /> },
  { value: "video", label: "Record video", icon: <CircleDotIcon aria-hidden /> },
  { value: "library", label: "Library", icon: <ImagesIcon aria-hidden /> },
];

function Order() {
  const [values, setValues] = useState<readonly string[]>(all.map((item) => item.value));
  const [value, setValue] = useState("video");
  return (
    <div className="w-popover-width">
      <OrderList
        label="In the ring"
        items={values.flatMap((one) => all.filter((item) => item.value === one))}
        value={value}
        onValueChange={setValue}
        onOrderChange={setValues}
        removeLabel={(label) => `Take out ${label}`}
        onRemove={(one) => {
          setValues(values.filter((other) => other !== one));
        }}
      />
    </div>
  );
}

/** One is chosen; drag a row to move it. */
export const Default: StoryObj = { render: () => <Order /> };
