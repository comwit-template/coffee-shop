"use client";
import Link from "next/link";
import { useState } from "react";
import { formatMoney } from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import {
  ALL_PRODUCTS,
  buyableSku,
  nearest,
  placed,
  readPoint,
} from "@/lib/taste";
import { storefrontText as text } from "@/lib/ui-text";
import { usePageParams } from "@/lib/use-page-params";
import { TasteMap } from "@/services/app/_components/taste-map";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";

export function Picker() {
  const params = usePageParams("/map");
  const { home, list } = useCatalog((s) => ({
    home: s.home.suspend(),
    list: s.list.suspend(ALL_PRODUCTS),
  }));
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const [added, setAdded] = useState("");
  const products = list.data.items;
  if (!home.data || !placed(products).length)
    return <p className="shop-empty">{text.empty}</p>;

  const at = readPoint(params.get("at"));
  const skus = nearest(products, at).flatMap(
    (product) => buyableSku(product) ?? [],
  );
  const ids = skus.map((sku) => sku.id);
  const total = skus.reduce((sum, sku) => sum + sku.price, 0);
  const [first] = skus;

  return (
    <>
      <header className="ff-map-head">
        <h1 className="shop-page-title">{text.pages.map}</h1>
        <p>끌리는 자리를 누르면 가까운 원두 세 가지가 나와요.</p>
      </header>
      <TasteMap
        axes={home.data.tasteMap}
        products={products}
        at={at}
        // 서버를 기다리지 않고 바로 바꾼다. 주소는 그대로 공유할 수 있다.
        onPick={({ x, y }) =>
          window.history.replaceState(null, "", `/map?at=${x}-${y}`)
        }
      />
      <div className="ff-map-buy">
        {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
        {first && (
          <p>
            {skus.length}봉투 함께 담기
            <span>{first.optionLabel}</span>
          </p>
        )}
        <strong>{formatMoney(total)}</strong>
        {!me ? (
          <Button size="lg" asChild>
            <Link href="/login">로그인하고 담기</Link>
          </Button>
        ) : added && added === ids.join() ? (
          <Button size="lg" variant="outline" asChild>
            <Link href="/cart">담았어요. 장바구니 보기</Link>
          </Button>
        ) : (
          <Button
            size="lg"
            disabled={cart.busy || !ids.length}
            onClick={async () => {
              if (await cart.actions.addAll(ids)) setAdded(ids.join());
            }}
          >
            한 번에 담기
          </Button>
        )}
      </div>
    </>
  );
}
