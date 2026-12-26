"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { StorefrontView } from "@/lib/storefront";
import { ALL_PRODUCTS } from "@/lib/taste";
import { NextRoast } from "@/services/app/_components/next-roast";
import { WidePhoto } from "@/services/app/_components/wide-photo";
import { useCatalog } from "@/services/app/state/catalog";

/** 다음 로스팅일과 정기배송으로 가는 길. 사진은 정기배송 상품의 상세페이지 첫 사진이다. */
export function RoastDay({ home }: { home: StorefrontView }) {
  const products = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  const product = products.find(({ id }) => id === home.subscriptionId);
  const scene = product?.detail.scenes[0];
  if (!product || !scene) return null;
  return (
    <section className="ff-roast">
      <WidePhoto image={scene.image} mobileImage={scene.mobileImage} />
      <div>
        <p>다음 로스팅일</p>
        <h2>
          <NextRoast roast={home.roast} />
        </h2>
        <p>{home.roast.note}</p>
        <Link href="/subscribe" className="ff-more">
          정기배송 일정 보기 <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
