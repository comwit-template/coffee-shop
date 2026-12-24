"use client";
import { useState } from "react";
import type { ProductView } from "@/lib/commerce";
import type { StorefrontInput } from "@/lib/storefront";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";

type Fields = Pick<StorefrontInput, "tasteMap" | "roast" | "subscriptionId">;
const SIDES = [
  ["left", "왼쪽"],
  ["right", "오른쪽"],
  ["top", "위"],
  ["bottom", "아래"],
] as const;
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const toDates = (text: string) =>
  text
    .split(/[\s,]+/)
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
    .slice(0, 60);

/** 맛 지도 네 방향의 이름, 볶는 요일, 정기배송 상품. */
export function TasteFields({
  draft,
  products,
  onChange,
}: {
  draft: Fields;
  products: ProductView[];
  onChange(patch: Partial<Fields>): void;
}) {
  const { tasteMap, roast, subscriptionId } = draft;
  const [closed, setClosed] = useState(() => roast.closed.join(", "));
  return (
    <>
      <section className="space-y-3 rounded-card border border-border p-4">
        <h3 className="text-title-md">맛 지도</h3>
        <p className="text-body-sm text-muted-foreground">
          네 방향의 이름입니다. 원두의 자리는 상품 수정의 상세페이지에서
          정합니다.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SIDES.map(([side, label]) => (
            <TextField key={side} label={label} required>
              <Input
                value={tasteMap[side]}
                maxLength={12}
                onChange={(event) =>
                  onChange({
                    tasteMap: { ...tasteMap, [side]: event.target.value },
                  })
                }
              />
            </TextField>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-card border border-border p-4">
        <h3 className="text-title-md">볶는 날</h3>
        <p className="text-body-sm text-muted-foreground">
          상품과 홈에 다음 볶는 날이 나오고, 정기배송 날짜도 여기에 맞춥니다.
          요일을 모두 끄면 날짜가 나오지 않습니다.
        </p>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((name, day) => {
            const on = roast.days.includes(day);
            return (
              <Button
                key={day}
                type="button"
                size="sm"
                variant={on ? "default" : "outline"}
                aria-pressed={on}
                aria-label={`${name}요일`}
                onClick={() =>
                  onChange({
                    roast: {
                      ...roast,
                      days: on
                        ? roast.days.filter((item) => item !== day)
                        : [...roast.days, day].toSorted(),
                    },
                  })
                }
              >
                {name}
              </Button>
            );
          })}
        </div>
        <TextField
          label="쉬는 날"
          helperText="2027-01-01처럼 적고 쉼표로 나눕니다. 이날은 건너뜁니다."
        >
          <Input
            value={closed}
            placeholder="2027-01-01, 2027-02-08"
            onChange={(event) => {
              setClosed(event.target.value);
              onChange({
                roast: { ...roast, closed: toDates(event.target.value) },
              });
            }}
          />
        </TextField>
        <TextField label="한 줄 안내">
          <Input
            value={roast.note}
            maxLength={60}
            placeholder="볶은 다음 날 보내요"
            onChange={(event) =>
              onChange({ roast: { ...roast, note: event.target.value } })
            }
          />
        </TextField>
      </section>

      <section className="space-y-3 rounded-card border border-border p-4">
        <h3 className="text-title-md">정기배송 상품</h3>
        <p className="text-body-sm text-muted-foreground">
          정기배송 화면에서 고르는 상품입니다. 옵션에 “3회”, “2주마다”처럼
          적으면 보내는 날짜를 셈해 보여 줍니다. 상품 선택에서 찾는 상품이 안
          보이면 위에서 검색하세요.
        </p>
        <div className="flex flex-wrap gap-2">
          {products.map(({ id, name }) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={id === subscriptionId ? "default" : "outline"}
              aria-pressed={id === subscriptionId}
              onClick={() =>
                onChange({
                  subscriptionId: id === subscriptionId ? undefined : id,
                })
              }
            >
              {name}
            </Button>
          ))}
        </div>
      </section>
    </>
  );
}
