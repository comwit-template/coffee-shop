import { buildMetadata } from "@/lib/seo";
import TasteMapPage from "@/services/app/page/taste-map";

export const metadata = buildMetadata({
  title: "맛 지도",
  description:
    "산미와 단맛, 가벼움과 묵직함 사이에서 끌리는 자리를 누르면 가까운 원두 세 가지를 보여 드려요.",
  path: "/map",
});

export default function Page() {
  return <TasteMapPage />;
}
