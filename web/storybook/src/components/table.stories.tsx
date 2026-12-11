import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@allied/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@allied/ui/table";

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
