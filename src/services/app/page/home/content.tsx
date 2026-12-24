"use client";
import { Suspense, type ReactNode } from "react";
import { BannerRail } from "./banner-rail";
import { HomeMap } from "./home-map";
import { RoastDay } from "./roast-day";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { WidePhoto } from "@/services/app/_components/wide-photo";

export function HomeContent({ newArrivals }: { newArrivals: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  const { banners } = home;
  // 첫 번째 진열은 배너 바로 아래에 색 띠로 잇는다.
  const [strip, ...collections] = home.collections;
  return (
    <main className="shop-home">
      {banners.length > 0 && <BannerRail banners={banners} />}
      {strip && (
        <section className="ff-strip" aria-label={strip.title}>
          <ul>
            {strip.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <Suspense fallback={<div className="ff-home-map" aria-busy="true" />}>
        <HomeMap home={home} />
      </Suspense>
      {collections.map((collection, index) => (
        <section
          key={collection.title + index}
          className="ff-collection"
          data-photo={collection.image ? true : undefined}
        >
          {collection.image && (
            <WidePhoto
              image={collection.image}
              mobileImage={collection.mobileImage}
            />
          )}
          <h2>{collection.title}</h2>
          <ul>
            {collection.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {newArrivals}
      <Suspense>
        <RoastDay home={home} />
      </Suspense>
      <ShopFooter />
    </main>
  );
}
