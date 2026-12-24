"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { StorefrontView } from "@/lib/storefront";
import { ALL_PRODUCTS, placed, START } from "@/lib/taste";
import { TasteMap } from "@/services/app/_components/taste-map";
import { useCatalog } from "@/services/app/state/catalog";

export function HomeMap({ home }: { home: StorefrontView }) {
  const products = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  const [at, setAt] = useState(START);
  if (!placed(products).length) return null;
  return (
    <section className="ff-home-map">
      <header>
        <h2>어떤 맛이 좋아요?</h2>
        <p>지도에서 끌리는 자리를 누르면 가까운 원두 세 가지가 나와요.</p>
        <Link href={`/map?at=${at.x}-${at.y}`} className="ff-more">
          맛 지도 크게 보기 <ArrowRight />
        </Link>
      </header>
      <TasteMap
        axes={home.tasteMap}
        products={products}
        at={at}
        onPick={setAt}
      />
    </section>
  );
}
