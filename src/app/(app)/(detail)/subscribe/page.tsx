import { DetailScreen } from "@/lib/components/ui/app-screen";
import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Subscribe from "@/services/app/page/subscribe";

export const metadata = buildMetadata({
  title: "정기배송",
  description: "맛과 간격, 횟수를 고르면 볶는 날에 맞춰 원두 한 봉투씩 보내요.",
  path: "/subscribe",
});

export default function Page() {
  return (
    <DetailScreen fallback="/" title={storefrontText.pages.subscribe}>
      <Subscribe />
    </DetailScreen>
  );
}
