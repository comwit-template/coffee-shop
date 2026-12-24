import type { SkuOption } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";

type Roast = StorefrontView["roast"];
const DAY = 24 * 60 * 60 * 1000;
const KST = 9 * 60 * 60 * 1000;

/** 한국 날짜를 UTC 자정으로 옮긴 값. 요일과 날짜를 `getUTC*` 로 읽는다. */
const today = (now: Date) =>
  new Date(Math.floor((now.getTime() + KST) / DAY) * DAY);

/** `from` 다음 날부터 처음 오는 볶는 날. 볶는 요일이 없으면 null. */
function nextAfter({ days, closed }: Roast, from: Date): Date | null {
  if (!days.length) return null;
  for (let step = 1; step <= 90; step++) {
    const day = new Date(from.getTime() + step * DAY);
    if (
      days.includes(day.getUTCDay()) &&
      !closed.includes(day.toISOString().slice(0, 10))
    )
      return day;
  }
  return null;
}

/** 다음 볶는 날. 오늘 주문은 내일부터 처음 오는 볶는 날에 볶는다. */
export const nextRoast = (roast: Roast, now: Date) =>
  nextAfter(roast, today(now));

/** 정기배송으로 볶는 날. `weeks` 주마다 `count` 번이고, 쉬는 날이면 그다음 볶는 날로 미룬다. */
export function roastDates(
  roast: Roast,
  now: Date,
  weeks: number,
  count: number,
): Date[] {
  const first = nextRoast(roast, now);
  if (!first) return [];
  return Array.from({ length: count }, (_, index) =>
    nextAfter(roast, new Date(first.getTime() + index * weeks * 7 * DAY - DAY)),
  ).filter((day) => day !== null);
}

/** 옵션의 "3회", "2주마다"에서 횟수와 간격을 읽는다. 정기배송 상품이 아니면 null. */
export function readPlan(options: SkuOption[]) {
  const number = (pattern: RegExp) => {
    const found = options.map(({ value }) => pattern.exec(value)?.[1]);
    return Number(found.find(Boolean) ?? 0);
  };
  const count = number(/(\d+)\s*회/);
  const weeks = number(/(\d+)\s*주/);
  return count > 0 && count <= 24 && weeks > 0 ? { count, weeks } : null;
}

/** 예: 12월 29일 화요일 */
export const roastLabel = (day: Date) =>
  day.toLocaleDateString("ko-KR", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
