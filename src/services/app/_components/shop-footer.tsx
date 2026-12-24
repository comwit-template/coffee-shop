import Link from "next/link";
import { shopInfo } from "@/lib/shop-info";
import { sampleShop } from "@/lib/shop-mode";
import { SubscribeLink } from "./subscribe-link";

/** 가게 정보. 내용은 `src/lib/shop-info.ts` 에서 고친다. */
export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <p className="ff-logo" aria-hidden="true">
        {shopInfo.wordmark}
      </p>
      <nav aria-label="하단 메뉴">
        <Link href="/products">원두</Link>
        <Link href="/map">맛 지도</Link>
        <SubscribeLink />
        <Link href="/account/orders">주문 내역</Link>
      </nav>
      <p>
        <a href={`mailto:${shopInfo.email}`}>{shopInfo.email}</a>
        <br />
        {shopInfo.phone}
        {shopInfo.hours && (
          <>
            <br />
            {shopInfo.hours}
          </>
        )}
      </p>
      <p>
        {shopInfo.company} · 대표 {shopInfo.owner} · 사업자등록번호{" "}
        {shopInfo.businessNumber}
        <br />
        통신판매업 {shopInfo.mailOrderNumber} · {shopInfo.address}
        {sampleShop && (
          <>
            <br />
            견본 상점이에요. 실제로 주문되거나 결제되지 않아요.
          </>
        )}
      </p>
    </footer>
  );
}
