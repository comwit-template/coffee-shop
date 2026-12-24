import {
  formatMoney,
  formatOptions,
  formatPriceRange,
  type CategoryView,
  type ProductView,
  type SkuOption,
} from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import { shopInfo } from "@/lib/shop-info";
import type { StorefrontView } from "@/lib/storefront";
import type { CatalogAPI } from "@/services/app/api/catalog";
import type { StorefrontAPI } from "@/services/app/api/storefront";
import {
  banners,
  categories as groups,
  detailNotice,
  items,
  legalFacts,
  pictureSize,
  roast,
  sections,
  subscription,
  tasteMap,
  type SampleItem,
} from "./items";

const STOCK = 20;
const address = (file: string) => `/sample/${file}`;
function picture(file: string): ImageAsset {
  const [width, height] = pictureSize(file);
  return { url: address(file), width, height };
}

/** 사진과, 있으면 휴대폰용 세로 사진. */
const pictures = (image: string, mobileImage?: string) => ({
  image: picture(image),
  ...(mobileImage ? { mobileImage: picture(mobileImage) } : {}),
});

const categories: CategoryView[] = groups.map(({ id, name, image }) => ({
  id,
  slug: id,
  name,
  image: image ? picture(image) : null,
}));

/** 옵션마다 값을 모두 곱한다. 옵션이 없으면 빈 조합 하나다. */
const combine = (options: SampleItem["options"] = []) =>
  options.reduce<SkuOption[][]>(
    (rows, { name, values }) =>
      rows.flatMap((row) => values.map((value) => [...row, { name, value }])),
    [[]],
  );

const products: ProductView[] = items.map((item) => {
  const skus = combine(item.options).map((options, index) => {
    const key = options.map((option) => option.value).join("/");
    const code = `${item.id}-${String(index + 1).padStart(2, "0")}`;
    const price =
      options
        .map((option) => item.prices?.[option.value])
        .find((value) => value !== undefined) ?? item.price;
    const available = item.soldOut?.includes(key) ? 0 : STOCK;
    return {
      id: code,
      code,
      options,
      optionLabel: formatOptions(options),
      price,
      priceLabel: formatMoney(price),
      onHand: available,
      reserved: 0,
      available,
      active: true,
    };
  });
  // 실제 상점은 값이 싼 옵션부터, 값이 같으면 코드 순서로 보여 준다. 견본도 같게 맞춘다.
  skus.sort((a, b) => a.price - b.price || (a.code < b.code ? -1 : 1));
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    description: item.description,
    categoryId: item.category,
    status: "active",
    statusLabel: "판매 중",
    images: item.images.map(picture),
    detail: {
      label: item.label,
      color: item.color,
      altitude: item.altitude ?? "",
      process: item.process ?? "",
      notes: item.notes ?? [],
      taste: item.taste ?? null,
      howto: item.howto ?? [],
      scenes: (item.scenes ?? []).map(({ image, mobileImage, ...scene }) => ({
        ...pictures(image, mobileImage),
        ...scene,
      })),
      swatches: (item.swatches ?? []).map(({ image, ...swatch }) => ({
        ...swatch,
        ...(image ? { image: address(image) } : {}),
      })),
      facts: [...(item.facts ?? []), ...legalFacts].map(([name, value]) => ({
        name,
        value,
      })),
      table: item.table ?? { title: "", columns: [], rows: [] },
      notice: detailNotice,
    },
    skus,
    priceLabel: formatPriceRange(skus.map((sku) => sku.price)),
    createdLabel: "",
  };
});
const productById = new Map(products.map((product) => [product.id, product]));

const home: StorefrontView = {
  name: shopInfo.name,
  categories,
  banners: banners.map((banner) => {
    const product = productById.get(banner.product ?? "");
    const title = banner.title ?? product?.detail.label ?? "";
    return {
      image: banner.image ? picture(banner.image) : product!.images[0],
      ...(banner.mobileImage
        ? { mobileImage: picture(banner.mobileImage) }
        : {}),
      ...(banner.cover ? { cover: true } : {}),
      alt: product?.name ?? title,
      title,
      text:
        banner.text ??
        [product?.name, product?.detail.altitude].filter(Boolean).join("\n"),
      words: banner.words ?? product?.detail.notes ?? [],
      color: banner.color ?? product?.detail.color,
      href: product ? `/products/${product.id}` : (banner.href ?? "/products"),
      enabled: true,
    };
  }),
  collections: sections.map(({ title, image, mobileImage, items }) => ({
    title,
    ...(image ? pictures(image, mobileImage) : {}),
    products: items.flatMap((id) => productById.get(id) ?? []),
  })),
  tasteMap,
  roast,
  subscriptionId: subscription,
};

/** 화면, 테스트, 스토리, `pnpm seed:catalog` 가 함께 쓰는 견본 내용. */
export const sampleData = { products, categories, home };

export const sampleStorefront: StorefrontAPI = {
  find: async () => structuredClone(home),
};

const compact = (text: string) =>
  text.normalize("NFC").replaceAll(/\s/g, "").toLowerCase();

export const sampleCatalog: CatalogAPI = {
  find: async (id) => structuredClone(productById.get(id) ?? null),
  categories: async () => structuredClone(categories),
  async findAll(filter, { page, limit }) {
    const search = compact(filter.search);
    const found = products.filter(
      (product) =>
        (!filter.categoryId || product.categoryId === filter.categoryId) &&
        compact(product.name + product.detail.label).includes(search),
    );
    return {
      items: structuredClone(found.slice((page - 1) * limit, page * limit)),
      page,
      limit,
      total: found.length,
      totalPages: Math.ceil(found.length / limit),
    };
  },
};
