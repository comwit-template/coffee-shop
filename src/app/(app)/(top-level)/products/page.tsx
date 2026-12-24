import { buildMetadata } from "@/lib/seo";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: "원두",
  description: "싱글 오리진, 블렌드, 디카페인, 드립백을 산지의 색으로 골라 보세요.",
  path: "/products",
});

export default function Page() {
  return <Products />;
}
