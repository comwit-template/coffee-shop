import type { ImageAsset } from "@/lib/image";

/** PC에는 가로 사진, 휴대폰에는 세로 사진. 세로 사진이 없으면 가로 사진을 같이 쓴다. */
export function WidePhoto({
  image,
  mobileImage,
  alt = "",
  eager,
}: {
  image: ImageAsset;
  mobileImage?: ImageAsset;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <picture>
      {mobileImage && (
        <source
          media="(max-width: 768px)"
          srcSet={mobileImage.url}
          width={mobileImage.width}
          height={mobileImage.height}
        />
      )}
      <img
        src={image.url}
        width={image.width}
        height={image.height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
      />
    </picture>
  );
}
