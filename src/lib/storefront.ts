import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  entityId,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
const axis = z.string().trim().min(1).max(12);
export const defaultTasteMap = {
  left: "산미",
  right: "단맛",
  top: "가벼움",
  bottom: "묵직함",
};
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        /** 배경을 지운 봉투(3:4). `cover` 를 켜면 화면을 채우는 가로 사진(2:1)이다. */
        image: imageSchema,
        /** 휴대폰에서 보여 줄 세로 사진(봉투 3:4, 채우는 사진 4:5). 비우면 위 사진을 쓴다. */
        mobileImage: imageSchema.optional(),
        /** 켜면 바탕색 대신 사진이 화면을 채운다. */
        cover: z.boolean().optional(),
        /** 오른쪽에 세로로 놓는 맛 낱말. */
        words: z.array(z.string().trim().min(1).max(12)).max(3).optional(),
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진 위에 얹는 문구. 제목을 비우면 사진만 나온다(글자가 들어간 사진). */
        title: z.string().trim().max(60).optional(),
        text: z.string().trim().max(120).optional(),
        /** 사진 배경색. 문구 자리의 바탕을 여기에 맞춘다. */
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
      }),
    )
    .max(12)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품 위에 놓는 산지 풍경(16:9). 비우면 상품만 나온다. */
        image: imageSchema.optional(),
        /** 휴대폰에서 보여 줄 세로 풍경(4:5). 비우면 위 사진을 쓴다. */
        mobileImage: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
  /** 맛 지도 네 방향의 이름. 상품의 자리는 상품마다 `detail.taste` 에 있다. */
  tasteMap: z
    .object({
      left: axis,
      right: axis,
      top: axis,
      bottom: axis,
    })
    .default(defaultTasteMap),
  /** 볶는 요일(0 일요일 ~ 6 토요일)과 쉬는 날(YYYY-MM-DD). 다음 볶는 날과 정기배송 날짜를 셈한다. */
  roast: z
    .object({
      days: z.array(z.number().int().min(0).max(6)).max(7).default([]),
      closed: z
        .array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
        .max(60)
        .default([]),
      /** 날짜 옆에 붙는 한 줄. 예: 볶은 다음 날 보내요 */
      note: z.string().trim().max(60).default(""),
    })
    .default({ days: [], closed: [], note: "" }),
  /** 정기배송 화면에서 고르는 상품. 비우면 정기배송 화면이 상품을 보여 주지 않는다. */
  subscriptionId: entityId.optional(),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type StorefrontView = {
  name: string;
  banners: StorefrontInput["banners"];
  collections: {
    title: string;
    image?: ImageAsset;
    mobileImage?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
  tasteMap: StorefrontInput["tasteMap"];
  roast: StorefrontInput["roast"];
  subscriptionId?: string;
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  collections: [],
  tasteMap: defaultTasteMap,
  roast: { days: [], closed: [], note: "" },
});
