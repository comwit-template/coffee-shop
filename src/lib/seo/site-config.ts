import { shopInfo } from "@/lib/shop-info";

/** 검색 결과와 공유 미리보기의 기본값. 가게 이름과 소개는 `src/lib/shop-info.ts` 에서 고친다. */
export const siteConfig = {
  name: shopInfo.name,
  title: `${shopInfo.name} | 산지의 색으로 고르는 원두`,
  description: shopInfo.description,
  /** public/og.png (1200×630). */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
