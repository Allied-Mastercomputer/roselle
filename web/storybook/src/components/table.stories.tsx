import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@allied/ui/badge";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSortHead } from "@allied/ui/table";

const meta: Meta = { title: "Components/Table", component: Table };
export default meta;

const rows = [
  { chapter: 11, title: "The gate", state: "success" as const, label: "done" },
  { chapter: 12, title: "The letter", state: "waiting" as const, label: "review" },
  { chapter: 13, title: "Snow", state: "running" as const, label: "writing" },
];

export const Chapters: StoryObj = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Chapter</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>State</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.chapter}>
            <TableCell>{row.chapter}</TableCell>
            <TableCell>{row.title}</TableCell>
            <TableCell>
              <Badge variant={row.state}>{row.label}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

const pages = Array.from({ length: 14 }, (_, i) => ({ name: `Page ${String(i + 1).padStart(2, "0")}`, links: (i * 7) % 23 }));

function Sorted() {
  const [direction, setDirection] = useState<"ascending" | "descending" | undefined>("descending");
  const sorted =
    direction === undefined ? pages : [...pages].sort((a, b) => (direction === "ascending" ? a.links - b.links : b.links - a.links));
  return (
    <Table containerClassName="max-h-menu-max-height overflow-auto">
      <TableHeader sticky>
        <TableRow>
          <TableHead>Page</TableHead>
          <TableSortHead
            direction={direction}
            onSort={() => {
              setDirection(direction === "descending" ? "ascending" : direction === "ascending" ? undefined : "descending");
            }}
          >
            Links in
          </TableSortHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((p) => (
          <TableRow key={p.name}>
            <TableCell>{p.name}</TableCell>
            <TableCell>{p.links}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** A column that sorts, and a header that stays while the rows scroll. */
export const SortedAndSticky: StoryObj = { render: () => <Sorted /> };
