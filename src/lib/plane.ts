const DARK = "#231a15";
const LIGHT = "#fffaf3";
/** 산지의 색을 정하지 않은 상품의 바탕. */
export const PLAIN = "#cdc6ba";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

/** 바탕색 위에서 더 잘 읽히는 글자색. */
export const inkOn = (color: string) =>
  contrast(color, DARK) >= contrast(color, LIGHT) ? DARK : LIGHT;

/** 바탕색과 글자색을 함께 준다. */
export const plane = (color = PLAIN) => ({
  background: color,
  color: inkOn(color),
});
