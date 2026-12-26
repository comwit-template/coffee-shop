"use client";
import Link from "next/link";
import { X } from "lucide-react";
import { formatMoney } from "@/lib/commerce";
import { useHydrated } from "@/lib/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { Stepper } from "@/services/app/_components/stepper";
import { Thumb } from "@/services/app/_components/thumb";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";

export default function Cart() {
  const me = useUser((s) => s.me.data);
  return (
    <AppScreen>
      <main className="shop-section ff-narrow">
        <h1 className="shop-page-title">장바구니</h1>
        {me ? (
          <CartItems userId={me.id} />
        ) : (
          <div className="shop-empty">
            <p>로그인하면 담아 둔 상품을 볼 수 있어요.</p>
            <Button size="lg" asChild>
              <Link href="/login">로그인</Link>
            </Button>
          </div>
        )}
      </main>
    </AppScreen>
  );
}

function CartItems({ userId }: { userId: string }) {
  const state = useCart((s) => ({
    cart: s.cart.load(userId),
    error: s.error,
    busy: s.isSaving,
    actions: s.actions,
  }));
  const hydrated = useHydrated();
  const cart = state.cart.data;
  if (state.cart.isError)
    return (
      <Alert tone="destructive">
        장바구니를 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!cart || !hydrated) return <p role="status">장바구니를 불러오는 중…</p>;
  if (cart.items.length === 0)
    return (
      <div className="shop-empty">
        <p>장바구니가 비어 있습니다.</p>
        <div>
          <Button size="lg" asChild>
            <Link href="/map">맛 지도</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/products">상품 둘러보기</Link>
          </Button>
        </div>
      </div>
    );
  return (
    <div className="ff-cart">
      <div>
        {state.error && <Alert tone="destructive">{state.error}</Alert>}
        <ul className="shop-cart-list">
          {cart.items.map((item) => (
            <li key={item.skuId}>
              <Link href={`/products/${item.productId}`}>
                <Thumb skuId={item.skuId} image={item.image} />
              </Link>
              <div>
                <h2>
                  <Link href={`/products/${item.productId}`}>{item.name}</Link>
                </h2>
                <p>{item.optionLabel}</p>
                {!item.purchasable && (
                  <p className="text-destructive">
                    주문 불가 · 수량이나 판매 상태를 확인해 주세요.
                  </p>
                )}
                <Stepper
                  label={item.name}
                  count={item.quantity}
                  max={item.available}
                  disabled={state.busy}
                  onChange={(quantity) =>
                    void state.actions.setQuantity(item.skuId, quantity)
                  }
                />
              </div>
              <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
              <Button
                variant="plain"
                size="none"
                aria-label={`${item.name} 빼기`}
                disabled={state.busy}
                onClick={() => void state.actions.setQuantity(item.skuId, 0)}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <div className="shop-cart-total">
        <dl>
          <div>
            <dt>상품 금액</dt>
            <dd>{formatMoney(cart.subtotal)}</dd>
          </div>
          <div>
            <dt>배송비</dt>
            <dd>{cart.shippingFee ? formatMoney(cart.shippingFee) : "무료"}</dd>
          </div>
          <div>
            <dt>총 주문 금액</dt>
            <dd>{cart.totalLabel}</dd>
          </div>
        </dl>
        {state.busy || cart.items.some((item) => !item.purchasable) ? (
          <Button size="lg" disabled>
            주문서 보기
          </Button>
        ) : (
          <Button size="lg" asChild>
            <Link href="/checkout">주문서 보기</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
