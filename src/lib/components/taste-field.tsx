"use client";
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { ProductView } from "@/lib/commerce";
import { PLAIN } from "@/lib/plane";
import type { StorefrontView } from "@/lib/storefront";
import { placed, toPoint, type Point } from "@/lib/taste";
import { Button } from "@/lib/components/ui/button";

const STEP = 5;
const ARROWS: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
};
type Axes = StorefrontView["tasteMap"];
type Bean = Pick<ProductView, "id" | "name" | "detail">;

const place = ({ x, y }: Point) => ({ left: `${x}%`, top: `${y}%` });

/** 맛 지도. 손님 화면과 관리자가 함께 쓴다. 네 방향의 이름과 원두의 자리. 원두마다 제 색이 번져 지도의 바탕이 된다. */
export function TasteField({
  axes,
  products,
  at,
  near = [],
  onPick,
}: {
  axes: Axes;
  products: Bean[];
  at?: Point;
  near?: Bean[];
  onPick?(at: Point): void;
}) {
  const field = useRef<HTMLDivElement>(null);
  const beans = placed(products);
  const ids = new Set(near.map(({ id }) => id));
  function press(event: PointerEvent) {
    const box = field.current?.getBoundingClientRect();
    if (!box) return;
    onPick?.(
      toPoint(
        ((event.clientX - box.left) / box.width) * 100,
        ((event.clientY - box.top) / box.height) * 100,
      ),
    );
  }
  function keys(event: KeyboardEvent) {
    const move = ARROWS[event.key];
    if (!move || !at) return;
    event.preventDefault();
    onPick?.(toPoint(at.x + move[0], at.y + move[1]));
  }
  return (
    <div className="ff-field" data-pick={onPick ? true : undefined}>
      <span className="ff-axis" data-side="top">
        {axes.top}
      </span>
      <span className="ff-axis" data-side="left">
        {axes.left}
      </span>
      <span className="ff-axis" data-side="right">
        {axes.right}
      </span>
      <span className="ff-axis" data-side="bottom">
        {axes.bottom}
      </span>
      <div className="ff-field-inner" ref={field}>
        {beans.map(({ id, detail }) => (
          <i
            key={id}
            className="ff-glow"
            style={{
              ...place(detail.taste),
              background: `radial-gradient(closest-side, ${detail.color ?? PLAIN}, transparent)`,
            }}
          />
        ))}
        {at && (
          <svg aria-hidden="true">
            {near.map(
              ({ id, detail }) =>
                detail.taste && (
                  <line
                    key={id}
                    x1={`${at.x}%`}
                    y1={`${at.y}%`}
                    x2={`${detail.taste.x}%`}
                    y2={`${detail.taste.y}%`}
                  />
                ),
            )}
          </svg>
        )}
        {beans.map(({ id, name, detail }) => (
          <span
            key={id}
            className="ff-dot"
            data-near={ids.has(id) || undefined}
            data-flip={detail.taste.x > 72 || undefined}
            style={place(detail.taste)}
          >
            <i style={{ background: detail.color ?? PLAIN }} />
            <span className="ff-serif">{detail.label || name}</span>
          </span>
        ))}
        {onPick && at && (
          <>
            <span className="ff-mark" aria-hidden="true" style={place(at)} />
            <Button
              variant="plain"
              size="none"
              className="ff-field-press"
              aria-label={`맛 지도. 화살표 키로 자리를 옮겨요. ${axes.right} ${at.x}, ${axes.bottom} ${at.y}`}
              onPointerDown={press}
              onKeyDown={keys}
            />
          </>
        )}
      </div>
    </div>
  );
}
