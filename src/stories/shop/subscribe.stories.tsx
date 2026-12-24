/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import DetailLayout from "@/app/(app)/(detail)/layout";
import Page from "@/app/(app)/(detail)/subscribe/page";
import { sampleStore } from "../fixtures";

const meta = {
  title: "쇼핑몰/정기배송",
  parameters: {
    nextjs: { navigation: { pathname: "/subscribe" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <DetailLayout>
      <Page />
    </DetailLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = {
  name: "견본 상점",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "6회" }));
    await expect(canvas.getByRole("button", { name: "6회" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  },
};
export const Empty: Story = {
  name: "정기배송 없음",
  parameters: { apiMock: { mode: "empty" } },
};
