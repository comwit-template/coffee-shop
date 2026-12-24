import { action } from "@comwit/state";
import { cart as api } from "../../source";
import { mutate } from "@/lib/commerce-state";
import { cart } from "../model";
import type { CartActions } from "../types";
export const manageActions = action<CartActions>(({ state }) => {
  class CartActions {
    private model = state(cart);
    add(skuId: string, quantity: number) {
      return this.put([skuId], quantity);
    }
    addAll(skuIds: string[]) {
      return this.put(skuIds, 1);
    }
    private async put(skuIds: string[], quantity: number) {
      if (this.model.isSaving) return false;
      this.model.isSaving = true;
      this.model.error = null;
      try {
        const { items } = await api.find();
        try {
          for (const skuId of skuIds) {
            const saved = items.find((item) => item.skuId === skuId);
            await api.setQuantity(skuId, (saved?.quantity ?? 0) + quantity);
          }
        } finally {
          await this.refresh();
        }
        return true;
      } catch (error) {
        this.model.error =
          error instanceof Error ? error.message : "담지 못했습니다.";
        return false;
      } finally {
        this.model.isSaving = false;
      }
    }
    async refresh() {
      await this.model.cart.refetch();
    }
    async setQuantity(skuId: string, quantity: number) {
      await mutate(this.model, async () => {
        await api.setQuantity(skuId, quantity);
        await this.refresh();
      });
    }
  }
  return new CartActions();
});
