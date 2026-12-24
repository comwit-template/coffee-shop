/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { sampleData } from "@/lib/sample-shop";
import { nearest, placed } from "@/lib/taste";
import TasteMapPage from "@/services/app/page/taste-map";
import { sampleStore } from "../fixtures";

const last = placed(sampleData.products).at(-1)!;
const { x, y } = last.detail.taste;
const meta = {
  title: "쇼핑몰/맛 지도",
  parameters: {
    nextjs: { navigation: { pathname: "/map" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <TasteMapPage />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = { name: "견본 상점" };
export const FromAddress: Story = {
  name: "주소로 연 자리",
  parameters: {
    nextjs: { navigation: { pathname: "/map", query: { at: `${x}-${y}` } } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const near = within(
      await canvas.findByRole("list", { name: "가까운 원두" }),
    );
    const names = nearest(sampleData.products, { x, y }).map((p) => p.name);
    for (const [index, item] of near.getAllByRole("listitem").entries())
      if (names[index]) await expect(item).toHaveTextContent(names[index]);
    const map = canvas.getByRole("button", { name: /^맛 지도/ });
    await fireEvent.keyDown(map, { key: "ArrowLeft" });
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
