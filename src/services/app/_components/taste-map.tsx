"use client";
import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { plane } from "@/lib/plane";
import type { StorefrontView } from "@/lib/storefront";
import { nearest, type Point } from "@/lib/taste";
import { TasteField } from "@/lib/components/taste-field";
import { Bag } from "./bag";

type Axes = StorefrontView["tasteMap"];

/** 자리를 누르면 가까운 원두 세 가지가 봉투로 나온다. */
export function TasteMap({
  axes,
  products,
  at,
  onPick,
}: {
  axes: Axes;
  products: ProductView[];
  at: Point;
  onPick(at: Point): void;
}) {
  const near = nearest(products, at);
  return (
    <div className="ff-map">
      <TasteField
        axes={axes}
        products={products}
        at={at}
        near={near}
        onPick={onPick}
      />
      <ul className="ff-near" aria-label="가까운 원두" aria-live="polite">
        {near.map((product, index) => (
          <li key={index} style={plane(product.detail.color)}>
            <Link href={`/products/${product.id}`}>
              <Bag key={product.id} product={product} />
              <span className="ff-near-text">
                {product.detail.label && (
                  <span className="ff-serif" aria-hidden="true">
                    {product.detail.label}
                  </span>
                )}
                <span>{product.name}</span>
                <span>
                  {product.detail.notes.map((note) => (
                    <span key={note}>{note}</span>
                  ))}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
