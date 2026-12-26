"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { inkOn, PLAIN } from "@/lib/plane";
import { storefrontText as text } from "@/lib/ui-text";
import type { StorefrontView } from "@/lib/storefront";
import { WidePhoto } from "@/services/app/_components/wide-photo";
import { formatPriceRange } from "@/lib/commerce";
import { ALL_PRODUCTS } from "@/lib/taste";
import { useCatalog } from "@/services/app/state/catalog";

type Banner = StorefrontView["banners"][number];
const colorOf = (banner?: Banner) => banner?.color ?? PLAIN;

/** 봉투를 넘기면 화면 한 면의 색이 다음 산지의 색으로 섞여 간다. */
export function BannerRail({ banners }: { banners: Banner[] }) {
  const hero = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const current = Math.min(index, banners.length - 1);
  const ink = inkOn(colorOf(banners[current]));

  function step(direction: number) {
    const el = rail.current;
    if (!el?.clientWidth) return;
    const next = (current + direction + banners.length) % banners.length;
    el.scrollTo({
      left: next * el.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  // 머리글이 이 색 위에 얹히므로 글자색을 함께 바꾼다. 다른 화면으로 가면 되돌린다.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--hero-ink", ink);
    return () => {
      root.style.removeProperty("--hero-ink");
    };
  }, [ink]);

  return (
    <section
      ref={hero}
      aria-label={text.banners}
      className="ff-hero"
      style={{ background: colorOf(banners[0]) }}
    >
      <div
        className="shop-banners"
        ref={rail}
        onScroll={({ currentTarget: el }) => {
          if (!el.clientWidth || !hero.current) return;
          const at = Math.max(0, el.scrollLeft / el.clientWidth);
          const from = Math.floor(at);
          hero.current.style.background = `color-mix(in oklab, ${colorOf(banners[from + 1] ?? banners[from])} ${Math.round((at - from) * 100)}%, ${colorOf(banners[from])})`;
          setIndex(Math.round(at));
        }}
      >
        {banners.map((banner, i) => (
          <Link
            key={banner.image.url + i}
            href={banner.href}
            className="shop-banner"
            data-cover={banner.cover || undefined}
            data-current={i === current || undefined}
            style={{ color: inkOn(colorOf(banner)) }}
          >
            <WidePhoto
              image={banner.image}
              mobileImage={banner.mobileImage}
              alt={banner.title ? "" : banner.alt}
              eager={i === 0}
            />
            {banner.title || banner.words?.length ? (
              <span className="shop-banner-text">
                {banner.title && (
                  <strong className="ff-serif">{banner.title}</strong>
                )}
                {banner.text && <span>{banner.text}</span>}
                {!!banner.words?.length && (
                  <span>{banner.words.join(" · ")}</span>
                )}
                {banner.title && banner.href.startsWith("/products/") && (
                  <span className="ff-banner-offer">
                    <Suspense fallback={<span aria-busy="true" />}>
                      <BannerPrice href={banner.href} />
                    </Suspense>
                    <span className="ff-banner-link">
                      원두 상세 보기 <ArrowRight />
                    </span>
                  </span>
                )}
                {banner.title && banner.href === "/subscribe" && (
                  <span className="ff-banner-link">
                    정기배송 일정 보기 <ArrowRight />
                  </span>
                )}
              </span>
            ) : null}
          </Link>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="ff-hero-nav" style={{ color: ink }}>
          <Button
            variant="plain"
            size="none"
            aria-label={text.previousBanner}
            onClick={() => step(-1)}
          >
            <ArrowLeft />
          </Button>
          <span aria-live="polite">
            {current + 1} / {banners.length}
          </span>
          <Button
            variant="plain"
            size="none"
            aria-label={text.nextBanner}
            onClick={() => step(1)}
          >
            <ArrowRight />
          </Button>
        </div>
      )}
    </section>
  );
}

// 맛 지도와 같은 목록에서 가격을 읽어 배너에 별도로 저장하지 않는다.
function BannerPrice({ href }: { href: string }) {
  const products = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  const product = products.find((item) => href === `/products/${item.id}`);
  if (!product) return null;
  const sizes = new Map<string, number[]>();
  for (const sku of product.skus) {
    if (!sku.active || !sku.available) continue;
    const size =
      sku.options.find((option) => option.name === "용량")?.value ?? "";
    sizes.set(size, [...(sizes.get(size) ?? []), sku.price]);
  }
  if (!sizes.size) return <span>품절</span>;
  if (sizes.size > 2 || sizes.has("")) return <span>{product.priceLabel}</span>;
  return (
    <span className="ff-banner-prices">
      {Array.from(sizes, ([size, prices]) => (
        <span key={size}>
          {size} {formatPriceRange(prices)}
        </span>
      ))}
    </span>
  );
}
