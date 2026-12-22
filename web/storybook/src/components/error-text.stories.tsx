import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorText } from "@allied/ui/error-text";

const meta: Meta = { title: "Components/ErrorText", component: ErrorText };
export default meta;

export const Plain: StoryObj = { render: () => <ErrorText>The folder is not a git repository.</ErrorText> };

export const WithLabel: StoryObj = {
  render: () => <ErrorText label="Source app:">the truth branch trunk does not exist.</ErrorText>,
};
