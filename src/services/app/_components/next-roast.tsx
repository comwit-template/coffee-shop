"use client";
import { nextRoast, roastLabel } from "@/lib/roast";
import { useHydrated } from "@/lib/use-hydrated";
import type { StorefrontView } from "@/lib/storefront";

/** 다음 볶는 날. 날짜는 보는 순간에 셈하므로 첫 화면을 맞춘 다음에 나온다. 볶는 요일이 없으면 나오지 않는다. */
export function NextRoast({ roast }: { roast: StorefrontView["roast"] }) {
  const day = useHydrated() ? nextRoast(roast, new Date()) : null;
  // 빈 칸을 넣어 날짜가 들어와도 아래가 밀리지 않게 한다.
  if (!day) return <span aria-hidden="true">{"\u00a0"}</span>;
  return (
    <time dateTime={day.toISOString().slice(0, 10)}>{roastLabel(day)}</time>
  );
}
