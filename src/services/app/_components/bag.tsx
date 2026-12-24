import type { ProductView } from "@/lib/commerce";
import { plane } from "@/lib/plane";
import { cn } from "@/lib/utils/cn";

/** 상품의 색 위에 첫 사진을 놓는다. 배경을 지운 사진이면 봉투만 서 있고, 배경이 있는 사진도 잘리지 않는다. */
export function Bag({
  product: { images, detail },
  eager,
  className,
}: {
  product: Pick<ProductView, "images" | "detail">;
  eager?: boolean;
  className?: string;
}) {
  const [image] = images;
  return (
    <span className={cn("ff-bag", className)} style={plane(detail.color)}>
      {image && (
        <img
          src={image.thumb ?? image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      )}
    </span>
  );
}
