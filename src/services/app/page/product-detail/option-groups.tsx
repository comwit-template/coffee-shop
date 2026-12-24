"use client";
import type { ProductView, SkuView } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";

const canBuy = (sku: SkuView) => sku.active && sku.available > 0;
const valueOf = (sku: SkuView, name: string) =>
  sku.options.find((option) => option.name === name)?.value;

/** 옵션 이름마다 한 줄씩 고른다. 고른 값이 다른 줄과 맞지 않으면 살 수 있는 조합으로 옮긴다. */
export function OptionGroups({
  product,
  sku,
  disabled,
  onSelect,
}: {
  product: ProductView;
  sku: SkuView | undefined;
  disabled: boolean;
  onSelect(sku: SkuView): void;
}) {
  const names = [
    ...new Set(product.skus.flatMap((s) => s.options.map((o) => o.name))),
  ];
  /** 이 값을 가진 SKU 가운데 살 수 있고, 지금 고른 나머지 옵션과 가장 많이 겹치는 것. */
  function pick(name: string, value: string) {
    const score = (item: SkuView) =>
      names.filter(
        (n) => n !== name && sku && valueOf(item, n) === valueOf(sku, n),
      ).length + (canBuy(item) ? names.length : 0);
    return product.skus
      .filter((item) => valueOf(item, name) === value)
      .toSorted((a, b) => score(b) - score(a))[0];
  }
  return names.map((name) => {
    const values = [
      ...new Set(product.skus.flatMap((s) => valueOf(s, name) ?? [])),
    ];
    return (
      <fieldset key={name} disabled={disabled}>
        <legend>{name}</legend>
        <div className="ff-choices">
          {values.map((value) => {
            const next = pick(name, value);
            const swatch = product.detail.swatches.find(
              (item) => item.value === value,
            );
            return (
              <Button
                key={value}
                variant="plain"
                size="none"
                aria-pressed={sku ? valueOf(sku, name) === value : false}
                disabled={!next || !canBuy(next)}
                onClick={() => onSelect(next)}
              >
                {swatch?.color && (
                  <i aria-hidden="true" style={{ background: swatch.color }} />
                )}
                {value}
              </Button>
            );
          })}
        </div>
      </fieldset>
    );
  });
}
