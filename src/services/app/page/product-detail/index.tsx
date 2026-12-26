"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { keepPreviousKey } from "@/lib/state";
import { useCatalog } from "@/services/app/state/catalog";
import { useMobile } from "@comwit/ui";
import { plane } from "@/lib/plane";
import { readPlan } from "@/lib/roast";
import { NextRoast } from "@/services/app/_components/next-roast";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { Purchase } from "./purchase";
import { Story } from "./story";
import { TasteSpot } from "./taste-spot";
import { ProductNotFound } from "./not-found";

export { ProductDetailSkeleton } from "./skeleton";
export { ProductNotFound } from "./not-found";

// 상품 상세. 디자인은 섹션 파일로 나눠 바꾼다(page.ai.md). 담기는 useCart.actions.
//
// 진입 셋이 같은 `.suspend(id)` 한 줄을 탄다(state.ai.md → Detail seed).
//   - 직접 진입·새로고침·공유·봇: suspend → 같은 요청에서 SSR(SEO), 결과는 클라 캐시로 스트리밍.
//   - 목록에서 소프트 내비: detail 모델의 `seed` 가 list 캐시의 항목을 찾아 바로 그린다(`isPartial: true`, 스켈레톤 없음).
//     커밋 뒤 백그라운드로 전체 상세를 다시 받아 최신 재고로 올라간다.
//   - 목록 캐시가 없는 소프트 내비(장바구니 → 상품): 클라에서 기다리는 동안 스켈레톤.
// 맛 지도는 다른 상품이 필요해 TasteSpot 이 자기 Suspense 경계 안에서 따로 조회한다.
export default function ProductDetail({
  productId,
}: {
  productId: string | undefined;
}) {
  const { isMobile } = useMobile();
  const catalog = useCatalog((state) => ({
    // 뒤로 가는 동안 라우터에서 ID가 사라져도 이 화면의 마지막 조회를 유지한다.
    detail: state.detail.suspend(productId ?? keepPreviousKey),
    // 서버와 브라우저가 같은 화면으로 시작하도록 홈 문서도 기다린다.
    roast: state.home.suspend().data?.roast,
    actions: state.actions,
  }));
  const gallery = useRef<HTMLDivElement>(null);
  // 옵션을 고르면 관리자에서 연결한 사진을 맨 앞에 둔다.
  const [chosen, setChosen] = useState<string>();
  const product = catalog.detail.data;
  // PC에서는 머리글의 왼쪽 반이 산지의 색 위에 얹힌다. 다른 화면으로 가면 되돌린다.
  const shade = isMobile || !product ? null : plane(product.detail.color).color;
  useEffect(() => {
    if (!shade) return;
    const root = document.documentElement;
    root.dataset.split = "";
    root.style.setProperty("--split-ink", shade);
    return () => {
      delete root.dataset.split;
      root.style.removeProperty("--split-ink");
    };
  }, [shade]);
  if (productId == null && !product && !catalog.detail.isSuccess) return null;

  // 없는 상품은 queryFn 이 null 을 돌려준다(목록 캐시에 남은 삭제 상품도 재조회가 null). 오류는 not-found 가 아니다:
  // seed 위에서 재조회가 실패하면 `isError` 와 함께 목록 항목이 그대로 남는다.
  if (!product) return <ProductNotFound />;

  // 이 템플릿의 목록 항목은 곧 상세(같은 presentProduct)라 `isPartial` 동안에도 모든 필드가 있다.
  // 상세에만 있는 필드를 더하면 `catalog.detail.isPartial ? <SectionBones /> : <Section data={product.x} />` 로 가른다.
  const purchase = (
    <Purchase
      key={product.id}
      product={product}
      mobile={isMobile}
      onSelect={(sku) => {
        const photo = product.detail.swatches.find(
          ({ value, image }) =>
            image && sku.options.some((option) => option.value === value),
        )?.image;
        if (!photo) return;
        setChosen(photo);
        gallery.current?.scrollTo({ left: 0 });
      }}
    />
  );
  const images = product.images.toSorted(
    (a, b) => Number(b.url === chosen) - Number(a.url === chosen),
  );
  const { label, color, altitude, process, notes } = product.detail;
  // 정기배송은 고른 횟수만큼의 날짜가 옵션 아래에 나온다.
  const roast =
    catalog.roast?.days.length && !readPlan(product.skus[0]?.options ?? [])
      ? catalog.roast
      : undefined;
  const facts = [
    ["재배 고도", altitude],
    ["가공 방식", process],
  ].filter(([, value]) => value);
  return (
    <>
      <main
        aria-busy={catalog.detail.isPartial}
        className="shop-detail"
        data-mobile={isMobile || undefined}
      >
        <div className="shop-gallery" ref={gallery} style={plane(color)}>
          {images.map((image, index) => (
            <img
              key={image.url}
              src={image.url}
              width={image.width}
              height={image.height}
              alt={`${product.name} ${index + 1}`}
              loading={index === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>
        {/* 옵션은 왼쪽 사진이 이어지는 동안만 따라온다. */}
        <div className="ff-info">
          <section className="shop-product-info">
            {label && (
              <p className="ff-serif" aria-hidden="true">
                {label}
              </p>
            )}
            <h1>{product.name}</h1>
            {notes.length > 0 && (
              <ul className="ff-notes" aria-label="맛">
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
            <p className="shop-description">{product.description}</p>
            {(facts.length > 0 || roast) && (
              <dl className="ff-origin">
                {facts.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
                {roast && (
                  <div>
                    <dt>다음 로스팅일</dt>
                    <dd>
                      <NextRoast roast={roast} />
                    </dd>
                  </div>
                )}
              </dl>
            )}
            {!isMobile && purchase}
          </section>
        </div>
        <Story
          detail={product.detail}
          spot={
            <Suspense>
              <TasteSpot product={product} />
            </Suspense>
          }
        />
        {isMobile && purchase}
      </main>
      {!isMobile && <ShopFooter />}
    </>
  );
}
