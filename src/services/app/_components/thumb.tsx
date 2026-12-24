"use client";
import type { ImageAsset } from "@/lib/image";
import { plane } from "@/lib/plane";
import { ALL_PRODUCTS } from "@/lib/taste";
import { useCatalog } from "@/services/app/state/catalog";

/** 장바구니와 주문의 작은 사진. 목록에 있는 상품이면 산지의 색 위에 놓는다. */
export function Thumb({
  skuId,
  image,
}: {
  skuId: string;
  image: ImageAsset | null;
}) {
  const { items } = useCatalog((s) => s.list.load(ALL_PRODUCTS)).data;
  const product = items.find(({ skus }) => skus.some((s) => s.id === skuId));
  if (!image) return null;
  return (
    <span className="ff-thumb" style={plane(product?.detail.color)}>
      <img
        src={image.thumb ?? image.url}
        width={image.width}
        height={image.height}
        alt=""
      />
    </span>
  );
}
