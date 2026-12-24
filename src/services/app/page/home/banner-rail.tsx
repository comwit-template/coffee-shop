"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { inkOn, PLAIN } from "@/lib/plane";
import { storefrontText as text } from "@/lib/ui-text";
import type { StorefrontView } from "@/lib/storefront";
import { WidePhoto } from "@/services/app/_components/wide-photo";

const AUTO_MS = 6000;
type Banner = StorefrontView["banners"][number];
const colorOf = (banner?: Banner) => banner?.color ?? PLAIN;

/** 봉투를 넘기면 화면 한 면의 색이 다음 산지의 색으로 섞여 간다. */
export function BannerRail({ banners }: { banners: Banner[] }) {
  const hero = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // 손님이 한 번이라도 직접 넘기면 저절로 넘기지 않는다.
  const [auto, setAuto] = useState(true);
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
  useEffect(() => {
    if (
      !auto ||
      banners.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) step(1);
    }, AUTO_MS);
    return () => window.clearTimeout(timer);
  });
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
      onPointerDown={() => setAuto(false)}
      onFocus={() => setAuto(false)}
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
            {banner.title && (
              <span className="shop-banner-text">
                <strong className="ff-serif">{banner.title}</strong>
                {banner.text && <span>{banner.text}</span>}
              </span>
            )}
            {banner.words && banner.words.length > 0 && (
              <span className="ff-words">
                {banner.words.map((word) => (
                  <span key={word}>{word}</span>
                ))}
              </span>
            )}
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
          <span aria-live={auto ? "off" : "polite"}>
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
