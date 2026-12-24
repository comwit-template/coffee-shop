"use client";

import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { plane } from "@/lib/plane";
import { Skeleton } from "@/lib/components/ui/skeleton";

/**
 * 상품 카드(목록·홈 공용). 칸 전체가 산지의 색이고 칸끼리 붙어 색 띠가 된다.
 * 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({ product }: { product: ProductView }) {
  const [image, scene] = product.images;
  const { label, color, notes } = product.detail;
  const soldOut = product.skus.every((sku) => !sku.active || !sku.available);
  return (
    <Link
      href={`/products/${product.id}`}
      className="ff-card"
      style={plane(color)}
    >
      <span className="ff-card-photo">
        {image && (
          <img
            src={image.thumb ?? image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        )}
      </span>
      {scene && (
        <img
          className="ff-card-scene"
          src={scene.thumb ?? scene.url}
          width={scene.width}
          height={scene.height}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      <span className="ff-card-text">
        {label && (
          <span className="ff-serif" aria-hidden="true">
            {label}
          </span>
        )}
        <span>{product.name}</span>
        <span>{notes.join(", ")}</span>
        <span>
          {product.skus[0]?.priceLabel ?? product.priceLabel}
          {soldOut && " · 품절"}
        </span>
      </span>
    </Link>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return <Skeleton className="ff-card rounded-none" aria-hidden />;
}
