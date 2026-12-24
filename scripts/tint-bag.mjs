// 흰 봉투 사진 한 장에 산지의 색과 라벨 그림을 입혀 상품 첫 사진을 만든다: pnpm bag:tint <색> <라벨 그림> <결과.webp>
//   예: pnpm bag:tint "#aa9b68" public/sample/land-huila.webp public/sample/bag-huila.webp
// 봉투의 색은 바탕(상품의 color)보다 조금 짙게 고른다.
import sharp from "sharp";

const WHITE_BAG = "docs/brand/bag-white.webp";
const LABEL = { left: 340, top: 660, right: 696, bottom: 1152, border: 14 };
const PAPER = [243, 239, 231];
/** 흰 종이가 가장 밝은 곳의 밝기. 여기를 고른 색 그대로 둔다. */
const LIGHT = { bag: 0.86, label: 0.915 };

const [color, picture, target] = process.argv.slice(2);
if (!/^#[0-9a-f]{6}$/i.test(color ?? "") || !picture || !target)
  throw new Error('사용법: pnpm bag:tint "#aa9b68" <라벨 그림> <결과.webp>');

const tint = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
const { data, info } = await sharp(WHITE_BAG)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { left, top, right, bottom, border } = LABEL;
const width = right - left - border * 2;
const art = await sharp(picture)
  .removeAlpha()
  .resize(width, bottom - top - border * 2, { fit: "cover" })
  .raw()
  .toBuffer();

for (let y = 0; y < info.height; y++)
  for (let x = 0; x < info.width; x++) {
    const at = (y * info.width + x) * 4;
    const inside = (gap) =>
      x >= left + gap && x < right - gap && y >= top + gap && y < bottom - gap;
    const onLabel = inside(0);
    const from = ((y - top - border) * width + (x - left - border)) * 3;
    const base = inside(border)
      ? art.subarray(from, from + 3)
      : onLabel
        ? PAPER
        : tint;
    const light = data[at] / 255 / (onLabel ? LIGHT.label : LIGHT.bag);
    const shade = light > 1 ? 1 + (light - 1) * 0.6 : light ** 1.15;
    for (let n = 0; n < 3; n++) data[at + n] = Math.min(255, base[n] * shade);
  }
await sharp(data, { raw: info })
  .webp({ quality: 88, alphaQuality: 95 })
  .toFile(target);
console.log(target);
