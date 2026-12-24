"use client";

import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { usePageParams } from "@/lib/use-page-params";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { ProductListSkeleton } from "./skeleton";
import { Catalog } from "./catalog";

/** `params` 는 라우터가 없는 스토리에서만 넘긴다. 실제 화면은 주소에서 읽는다. */
export default function Products({ params }: { params?: URLSearchParams }) {
  return (
    <AppScreen>
      <main className="ff-list">
        <Suspense fallback={<ProductListSkeleton />}>
          {params ? <Catalog params={params} /> : <RouteCatalog />}
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

function RouteCatalog() {
  return <Catalog params={usePageParams("/products")} />;
}
