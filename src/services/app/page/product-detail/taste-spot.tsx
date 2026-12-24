"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductView } from "@/lib/commerce";
import { ALL_PRODUCTS, nearest } from "@/lib/taste";
import { TasteField } from "@/lib/components/taste-field";
import { ProductCard } from "@/services/app/_components/product-card";
import { useCatalog } from "@/services/app/state/catalog";

/** 이 원두가 맛 지도 어디에 있는지, 가까운 원두 두 가지는 무엇인지 보여 준다. */
export function TasteSpot({ product }: { product: ProductView }) {
  const { home, list } = useCatalog((s) => ({
    home: s.home.suspend(),
    list: s.list.suspend(ALL_PRODUCTS),
  }));
  const { taste } = product.detail;
  if (!home.data || !taste) return null;
  const others = list.data.items.filter(({ id }) => id !== product.id);
  const near = nearest(others, taste, 2);
  return (
    <section className="ff-spot">
      <div>
        <h2>맛 지도에서 여기예요</h2>
        <TasteField
          axes={home.data.tasteMap}
          products={list.data.items}
          near={[product]}
        />
        <Link href={`/map?at=${taste.x}-${taste.y}`} className="ff-more">
          이 자리에서 더 찾기 <ArrowRight />
        </Link>
      </div>
      {near.length > 0 && (
        <ul aria-label="맛이 가까운 원두">
          {near.map((item) => (
            <li key={item.id}>
              <ProductCard product={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
