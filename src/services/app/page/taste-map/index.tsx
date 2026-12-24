"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { Picker } from "./picker";

export default function TasteMapPage() {
  return (
    <AppScreen>
      <main className="ff-map-page">
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              지도를 펴는 중…
            </div>
          }
        >
          <Picker />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
