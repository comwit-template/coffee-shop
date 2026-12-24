import type { Query } from "@comwit/state";
import type { CartView } from "@/lib/commerce";
export type * from "@/lib/commerce";
export type CartState = {
  cart: Query<CartView | null, string>;
  isSaving: boolean;
  error: string | null;
};
export type CartActions = {
  add(skuId: string, quantity: number): Promise<boolean>;
  /** 여러 상품을 하나씩 한 번에 담는다. 도중에 실패하면 담긴 것까지 보여 주고 false. */
  addAll(skuIds: string[]): Promise<boolean>;
  setQuantity(skuId: string, quantity: number): Promise<void>;
  refresh(): Promise<void>;
};
