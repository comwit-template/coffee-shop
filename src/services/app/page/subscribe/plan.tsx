"use client";
import Link from "next/link";
import { Button } from "@/lib/components/ui/button";
import { ALL_PRODUCTS } from "@/lib/taste";
import { WidePhoto } from "@/services/app/_components/wide-photo";
import { Purchase } from "@/services/app/page/product-detail/purchase";
import { useCatalog } from "@/services/app/state/catalog";

/** 정기배송 상품 하나를 한 화면에서 고른다. 어떤 상품인지는 홈 문서의 `subscriptionId` 로 정한다. */
export function SubscribePlan() {
  const { home, list } = useCatalog((s) => ({
    home: s.home.suspend(),
    list: s.list.suspend(ALL_PRODUCTS),
  }));
  const product = list.data.items.find(
    ({ id }) => id === home.data?.subscriptionId,
  );
  if (!product)
    return (
      <main className="shop-section ff-narrow">
        <h1 className="shop-page-title">정기배송은 준비하고 있어요</h1>
        <Button size="lg" asChild>
          <Link href="/products">원두 둘러보기</Link>
        </Button>
      </main>
    );
  const [scene] = product.detail.scenes;
  return (
    <main className="ff-subscribe">
      {/* 반쪽 칸은 세로로 길어 PC에서도 세로 사진이 맞는다. */}
      {scene && <WidePhoto image={scene.mobileImage ?? scene.image} eager />}
      <section>
        <h1 className="shop-page-title">{product.name}</h1>
        <p className="shop-description">{product.description}</p>
        <Purchase product={product} />
        <dl className="ff-facts">
          {product.detail.facts.slice(0, 2).map(({ name, value }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
