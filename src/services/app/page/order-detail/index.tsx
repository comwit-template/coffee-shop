"use client";
import { formatMoney } from "@/lib/commerce";
import { useOrders } from "@/services/app/state/orders";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { Thumb } from "@/services/app/_components/thumb";
export { OrderDetailSkeleton } from "./skeleton";
export default function OrderDetail({ orderId }: { orderId: string }) {
  const state = useOrders((s) => ({
    detail: s.detail.load(orderId),
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const order = state.detail.data;
  if (state.detail.isError)
    return (
      <Alert tone="destructive">
        주문을 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!order)
    return (
      <p role="status" className="shop-loading">
        주문을 불러오는 중…
      </p>
    );
  return (
    <main className="shop-section ff-narrow">
      <h1 className="shop-page-title">주문 상세</h1>
      <p>
        {order.number} · {order.createdLabel}
      </p>
      <p className="mt-1 mb-8">
        {order.statusLabel} · {order.paymentLabel} · {order.fulfillmentLabel}
      </p>
      <ul className="shop-cart-list">
        {order.items.map((item) => (
          <li key={item.id}>
            <Thumb skuId={item.skuId} image={item.image} />
            <div>
              <h2>{item.name}</h2>
              <p>
                {item.optionLabel} · {item.quantity}개
              </p>
            </div>
            <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
          </li>
        ))}
      </ul>
      <dl className="ff-facts my-8">
        <div>
          <dt>상품 금액</dt>
          <dd>{order.subtotalLabel}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>{order.shippingLabel}</dd>
        </div>
        <div>
          <dt>총 주문 금액</dt>
          <dd>{order.totalLabel}</dd>
        </div>
        {order.status !== "sample" && (
          <div>
            <dt>배송지</dt>
            <dd>
              {order.address.address} {order.address.detail}
            </dd>
          </div>
        )}
        {order.shipment && (
          <div>
            <dt>배송 조회</dt>
            <dd>
              {order.shipment.carrier} {order.shipment.trackingNumber} ·{" "}
              {order.shipment.statusLabel}
            </dd>
          </div>
        )}
      </dl>
      {state.error && <Alert tone="destructive">{state.error}</Alert>}
      {order.paymentStatus === "unpaid" && order.status !== "cancelled" && (
        <Button
          variant="outline"
          disabled={state.busy}
          onClick={() => void state.actions.cancel(order.id)}
        >
          미결제 주문 취소
        </Button>
      )}
    </main>
  );
}
