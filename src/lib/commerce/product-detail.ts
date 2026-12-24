import { z } from "zod";
import { imageSchema } from "./image";

const cell = z.string().trim().max(40);

/**
 * 상품 상세페이지의 본문. 상품마다 `products.detail` 에 JSON 으로 저장하고 관리자에서 고친다.
 * 모든 칸은 비워 둘 수 있고, 비운 칸은 화면에 나오지 않는다.
 */
export const productDetailSchema = z.object({
  /** 상품명 위에 세리프로 나오는 영어 이름. */
  label: z.string().trim().max(30).default(""),
  /** 산지의 색. 봉투 뒤에 깔리는 바탕이고, 글자는 밝기에 맞춰 검정이나 흰색이 된다. */
  color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .optional(),
  /** 재배 고도. 예: 1,900–2,100m */
  altitude: z.string().trim().max(30).default(""),
  /** 가공 방식. 예: 워시드 */
  process: z.string().trim().max(20).default(""),
  /** 맛을 나타내는 낱말. */
  notes: z.array(z.string().trim().min(1).max(12)).max(3).default([]),
  /** 맛 지도에서 놓이는 자리(0~100). 비우면 지도에 나오지 않는다. */
  taste: z
    .object({
      x: z.number().int().min(0).max(100),
      y: z.number().int().min(0).max(100),
    })
    .nullable()
    .default(null),
  /** 내리는 법. 위에서부터 차례대로 읽는다. */
  howto: z.array(z.string().trim().min(1).max(160)).max(6).default([]),
  /** 큰 사진과 짧은 글. 위에서부터 이어진다. */
  scenes: z
    .array(
      z.object({
        image: imageSchema,
        /** 휴대폰에서 보여 줄 세로 사진(4:5). 비우면 위 사진을 쓴다. */
        mobileImage: imageSchema.optional(),
        title: z.string().trim().max(60).default(""),
        text: z.string().trim().max(300).default(""),
      }),
    )
    .max(12)
    .default([]),
  /** 옵션 값(예: 검정)에 붙이는 색과 사진. `value` 는 SKU 옵션 값과 같고 `image` 는 이 상품 사진 중 하나의 주소다. */
  swatches: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(60),
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
        image: z.string().optional(),
      }),
    )
    .max(20)
    .default([]),
  /** 소재, 원산지, 보관처럼 이름과 값으로 적는 정보. */
  facts: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(30),
        value: z.string().trim().min(1).max(200),
      }),
    )
    .max(20)
    .default([]),
  /** 크기나 성분처럼 여러 줄로 비교하는 표. */
  table: z
    .object({
      title: z.string().trim().max(40).default(""),
      columns: z.array(cell).max(8).default([]),
      rows: z.array(z.array(cell).max(8)).max(20).default([]),
    })
    .default({ title: "", columns: [], rows: [] }),
  /** 맨 아래에 작게 나오는 안내. */
  notice: z.string().trim().max(300).default(""),
});
export type ProductDetail = z.infer<typeof productDetailSchema>;
export const emptyProductDetail = (): ProductDetail =>
  productDetailSchema.parse({});
