import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@allied/ui/card";

const meta: Meta = { title: "Components/Card", component: Card };
export default meta;

export const Full: StoryObj = {
  render: () => (
    <Card className="max-w-dialog-narrow">
      <CardHeader>
        <CardTitle>Chapter 12</CardTitle>
        <CardDescription>Drafted, waiting for review.</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm">
            Open
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="text-text-secondary">Twelve events, three arcs, two findings.</CardContent>
      <CardFooter className="gap-row-gap">
        <Button size="sm">Review</Button>
        <Button size="sm" variant="outline">
          Later
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const Plain: StoryObj = {
  render: () => (
    <Card className="max-w-dialog-narrow">
      <CardContent>A card with content only.</CardContent>
    </Card>
  ),
};
