"use client";
import { useState } from "react";
import type { ProductDetail, ProductInput } from "@/lib/commerce";
import { PLAIN } from "@/lib/plane";
import { defaultTasteMap } from "@/lib/storefront";
import { START } from "@/lib/taste";
import { TasteField } from "@/lib/components/taste-field";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { useAdminCatalog } from "@/services/admin/state/catalog";
import { useStorefront } from "@/services/admin/state/storefront";

const toNotes = (text: string) =>
  text
    .split(",")
    .map((note) => note.trim().slice(0, 12))
    .filter(Boolean)
    .slice(0, 3);

/** 산지의 색과 맛. 맛 지도의 자리는 지도를 눌러 정한다. */
export function OriginFields({
  product,
  onChange,
}: {
  product: ProductInput;
  onChange(patch: Partial<ProductDetail>): void;
}) {
  const { detail } = product;
  const axes =
    useStorefront((s) => s.data.load()).data?.tasteMap ?? defaultTasteMap;
  const [notes, setNotes] = useState(() => detail.notes.join(", "));
  // 이 목록에 보이는 다른 원두를 함께 놓아 견주게 한다.
  const others = useAdminCatalog((s) => s.list.data.items).filter(
    ({ id }) => id !== product.id,
  );
  const bean = { id: "draft", name: product.name || "이 원두", detail };
  return (
    <section className="space-y-3">
      <h3 className="text-title-md">산지와 맛</h3>
      <div className="grid grid-cols-2 gap-3">
        <TextField label="영어 이름" helperText="상품명 위에 크게 나옵니다.">
          <Input
            value={detail.label}
            maxLength={30}
            placeholder="Yirgacheffe"
            onChange={(event) => onChange({ label: event.target.value })}
          />
        </TextField>
        <TextField
          label="산지의 색"
          helperText="봉투 뒤에 깔립니다. 글자색은 알아서 맞춥니다."
        >
          <Input
            bare
            type="color"
            className="size-9 cursor-pointer rounded-control"
            value={detail.color ?? PLAIN}
            onChange={(event) => onChange({ color: event.target.value })}
          />
        </TextField>
        <TextField label="고도">
          <Input
            value={detail.altitude}
            maxLength={30}
            placeholder="1,900–2,100m"
            onChange={(event) => onChange({ altitude: event.target.value })}
          />
        </TextField>
        <TextField label="가공 방식">
          <Input
            value={detail.process}
            maxLength={20}
            placeholder="워시드"
            onChange={(event) => onChange({ process: event.target.value })}
          />
        </TextField>
      </div>
      <TextField label="맛" helperText="세 낱말까지 쉼표로 나눠 적습니다.">
        <Input
          value={notes}
          placeholder="복숭아, 자스민, 꿀"
          onChange={(event) => {
            setNotes(event.target.value);
            onChange({ notes: toNotes(event.target.value) });
          }}
        />
      </TextField>
      <p className="text-label">맛 지도의 자리</p>
      {detail.taste ? (
        <>
          <div className="h-96 max-w-2xl">
            <TasteField
              axes={axes}
              products={[...others, bean]}
              near={[bean]}
              at={detail.taste}
              onPick={(taste) => onChange({ taste })}
            />
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => onChange({ taste: null })}
          >
            지도에서 빼기
          </Button>
        </>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange({ taste: START })}
        >
          지도에 놓기
        </Button>
      )}
      <p className="text-body-sm text-muted-foreground">
        놓을 자리를 누르면 옮겨집니다. 네 방향의 이름은 연결 설정의 홈 진열에서
        고칩니다.
      </p>
    </section>
  );
}
