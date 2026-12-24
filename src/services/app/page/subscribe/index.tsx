"use client";
import { Suspense } from "react";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { SubscribePlan } from "./plan";

export default function Subscribe() {
  return (
    <>
      <Suspense
        fallback={
          <div className="shop-loading" role="status">
            불러오는 중…
          </div>
        }
      >
        <SubscribePlan />
      </Suspense>
      <ShopFooter />
    </>
  );
}
