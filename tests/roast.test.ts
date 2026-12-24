import { expect, it } from "vitest";
import { nextRoast, readPlan, roastDates, roastLabel } from "@/lib/roast";

const roast = { days: [2, 4], closed: ["2027-01-12"], note: "" };
const iso = (day: Date | null) => day?.toISOString().slice(0, 10);

it("finds the next roast day in Korean time, never today, and skips closed days", () => {
  // 한국은 12월 29일 화요일 0시 30분이다. 오늘 볶는 원두에는 들어가지 못한다.
  expect(iso(nextRoast(roast, new Date("2026-12-28T15:30:00Z")))).toBe(
    "2026-12-31",
  );
  expect(iso(nextRoast(roast, new Date("2026-12-28T14:30:00Z")))).toBe(
    "2026-12-29",
  );
  expect(iso(nextRoast(roast, new Date("2027-01-10T03:00:00Z")))).toBe(
    "2027-01-14",
  );
  expect(nextRoast({ ...roast, days: [] }, new Date())).toBeNull();
});

it("spaces a subscription by weeks and moves a closed day to the next roast", () => {
  const from = new Date("2026-12-24T03:00:00Z");
  expect(roastDates(roast, from, 2, 3).map(iso)).toEqual([
    "2026-12-29",
    "2027-01-14",
    "2027-01-26",
  ]);
  expect(roastLabel(new Date("2026-12-29T00:00:00Z"))).toBe("12월 29일 화요일");
});

it("reads the plan only from options that carry both numbers", () => {
  const plan = (...values: string[]) =>
    readPlan(values.map((value) => ({ name: "옵션", value })));
  expect(plan("둥글게", "2주마다", "3회")).toEqual({ count: 3, weeks: 2 });
  expect(plan("200g", "핸드드립")).toBeNull();
  expect(plan("3회")).toBeNull();
});
