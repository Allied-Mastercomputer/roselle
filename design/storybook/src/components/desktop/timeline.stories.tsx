import type { Meta, StoryObj } from "@storybook/react-vite";
import { CameraIcon, MicIcon, MonitorIcon, ZoomInIcon } from "@allied/ui/icons";
import { useState } from "react";
import { Timeline, TimelineBlock, TimelineRow, TimelineRuler, TimelineWave } from "@allied/ui/desktop/timeline";

const meta: Meta = { title: "Desktop/Timeline", component: Timeline };
export default meta;

const length = 144;
const levels = Array.from({ length: 96 }, (_, index) => Math.abs(Math.sin(index * 0.9) * Math.cos(index * 0.37)));
const frames = [0, 1, 2, 3, 4, 5].map((frame) => <span key={frame} className="border-r border-line-subtle bg-surface-active" />);

function Recording() {
  const [picked, setPicked] = useState("2×");
  const [position, setPosition] = useState(52);
  const [zoom, setZoom] = useState<[number, number]>([20, 43]);
  const block = (label: string, start: number, end: number) => ({
    label,
    start,
    end,
    length,
    selected: picked === label,
    onSelect: () => {
      setPicked(label);
    },
  });
  return (
    <Timeline label="Recording" length={length} position={position}>
      <TimelineRuler
        label="Moment shown"
        length={length}
        position={position}
        ticks={[0, 30, 60, 90, 120].map((at) => ({ at, label: `${String(Math.floor(at / 60))}:${String(at % 60).padStart(2, "0")}` }))}
        marks={[{ at: 58, label: "Error shows" }]}
        onSeek={setPosition}
      />
      <TimelineRow icon={<MonitorIcon aria-hidden />} label="Screen" tall>
        <TimelineBlock {...block("First part", 0, 95)} media={frames} />
        <TimelineBlock {...block("Second part", 96, 144)} media={frames} />
      </TimelineRow>
      <TimelineRow icon={<ZoomInIcon aria-hidden />} label="Zoom">
        <TimelineBlock {...block("2×", ...zoom)} tone="info" onRangeChange={setZoom} />
      </TimelineRow>
      <TimelineRow icon={<CameraIcon aria-hidden />} label="Camera">
        <TimelineBlock {...block("Lower left", 0, 58)} tone="success" />
      </TimelineRow>
      <TimelineRow icon={<MicIcon aria-hidden />} label="Microphone">
        <TimelineWave levels={levels} />
      </TimelineRow>
    </Timeline>
  );
}

/** A recording in two parts, with a zoom to drag, the camera and a voice. */
export const Default: StoryObj = { render: () => <Recording /> };
