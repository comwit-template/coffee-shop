"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ALL_PRODUCTS } from "@/lib/taste";
import { useCatalog } from "@/services/app/state/catalog";
import { storefrontText } from "@/lib/ui-text";
import { ProductCard } from "@/services/app/_components/product-card";

// 읽는 상태: useCatalog list(.suspend — 맛 지도와 같은 캐시). 홈에 다시 오면 캐시로 바로 그린다.
// 카드는 평범한 링크 — 상세는 detail 의 `seed` 가 이 캐시에서 항목을 찾아 바로 그린다.
const SHOWN = 5;

export function NewArrivals() {
  const { list, home } = useCatalog((state) => ({
    list: state.list.suspend(ALL_PRODUCTS),
    home: state.home.suspend(),
  }));

  if (list.isError)
    return <p className="mt-4 text-body text-destructive">{list.error}</p>;
  // 배너 아래 색 띠에 나온 상품은 되풀이하지 않는다.
  const above = home.data?.collections[0]?.products ?? [];
  const items = list.data.items
    .filter((product) => !above.some(({ id }) => id === product.id))
    .slice(0, SHOWN);
  if (items.length === 0) return null;

  return (
    <section className="ff-rest">
      <header>
        <h2>{storefrontText.newArrivals}</h2>
        <Link href="/products" className="ff-more">
          {list.data.total}가지 모두 보기 <ArrowRight />
        </Link>
      </header>
      <ul className="shop-product-grid">
        {items.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
