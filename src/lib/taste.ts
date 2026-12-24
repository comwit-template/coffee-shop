import type { ProductView, SkuView } from "@/lib/commerce";

export type Point = { x: number; y: number };

/** 맛 지도, 홈, 상세가 함께 쓰는 전체 상품. 같은 캐시를 읽는다. */
export const ALL_PRODUCTS = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

/** 지도를 처음 열었을 때 놓는 자리. */
export const START: Point = { x: 46, y: 42 };

const clamp = (value: number) => Math.min(100, Math.max(0, Math.round(value)));
export const toPoint = (x: number, y: number): Point => ({
  x: clamp(x),
  y: clamp(y),
});

/** 주소의 `at=40-60` 을 읽는다. 없거나 틀리면 처음 자리다. */
export function readPoint(value: string | null): Point {
  const match = /^(\d{1,3})-(\d{1,3})$/.exec(value ?? "");
  return match ? toPoint(Number(match[1]), Number(match[2])) : START;
}

/** 지도에 자리가 있는 상품. */
export const placed = <T extends Pick<ProductView, "detail">>(products: T[]) =>
  products.filter(
    (product): product is T & { detail: { taste: Point } } =>
      product.detail.taste !== null,
  );

/** 누른 자리에서 가까운 순서로 고른다. 거리가 같으면 목록 순서를 따른다. */
export const nearest = (products: ProductView[], at: Point, count = 3) =>
  placed(products)
    .map((product) => ({
      product,
      far: Math.hypot(
        product.detail.taste.x - at.x,
        product.detail.taste.y - at.y,
      ),
    }))
    .sort((a, b) => a.far - b.far)
    .slice(0, count)
    .map(({ product }) => product);

/** 앞에 적은 옵션부터, 지금 살 수 있는 것을 고른다. */
export const buyableSku = (product: ProductView): SkuView | undefined =>
  product.skus.find((sku) => sku.active && sku.available > 0);
