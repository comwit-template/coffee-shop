"use client";
import type { SkuView } from "@/lib/commerce";
import { readPlan, roastDates, roastLabel } from "@/lib/roast";
import { useHydrated } from "@/lib/use-hydrated";
import { useCatalog } from "@/services/app/state/catalog";

/** 정기배송을 언제 볶아서 보내는지 받을 횟수만큼 날짜를 늘어놓는다. 날짜는 보는 순간에 셈한다. */
export function Schedule({ sku }: { sku: SkuView | undefined }) {
  const roast = useCatalog((s) => s.home.suspend()).data?.roast;
  const hydrated = useHydrated();
  const plan = sku && readPlan(sku.options);
  if (!roast?.days.length || !plan) return null;
  const days = hydrated
    ? roastDates(roast, new Date(), plan.weeks, plan.count)
    : [];
  return (
    <div className="ff-schedule">
      <p>로스팅 일정{roast.note && <span>{roast.note}</span>}</p>
      <ol>
        {days.map((day) => (
          <li key={day.toISOString()}>{roastLabel(day)}</li>
        ))}
      </ol>
    </div>
  );
}
