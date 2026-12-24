"use client";
import { Button } from "@/lib/components/ui/button";
import type { ImageAsset } from "@/lib/image";
import { ImageField } from "./image-field";

/** 가로 사진과 짝을 이루는 휴대폰용 세로 사진. 비우면 가로 사진이 그대로 나온다. */
export function MobilePhoto({
  image,
  helperText = "세로 4:5로 올립니다. 없으면 가로 사진이 나옵니다.",
  onChange,
}: {
  image: ImageAsset | undefined;
  helperText?: string;
  onChange(image: ImageAsset | undefined): void;
}) {
  return (
    <div className="flex items-end gap-3">
      {image && (
        <img
          src={image.thumb ?? image.url}
          width={image.width}
          height={image.height}
          alt="휴대폰 사진"
          className="h-28 w-auto rounded-control"
        />
      )}
      <ImageField
        label={image ? "휴대폰 사진 바꾸기" : "휴대폰 사진"}
        helperText={helperText}
        onImage={onChange}
      />
      {image && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(undefined)}
        >
          휴대폰 사진 제거
        </Button>
      )}
    </div>
  );
}
