import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { productDetailSchema } from "@/lib/commerce";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleOrders,
} from "@/lib/sample-shop";
import { contrast, inkOn, PLAIN } from "@/lib/plane";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { nearest, placed } from "@/lib/taste";
import { samplePhotos } from "../scripts/seed/catalog";

vi.mock("@/server/repository", () => ({}));

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem(key: string, value: string) {
      if (blocked) throw new Error("storage is blocked");
      saved.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}
beforeEach(() => browser());
afterEach(() => vi.unstubAllGlobals());

const { products, categories, home } = sampleData;

it("links every banner, section, category and swatch to something that exists", async () => {
  const links = [
    "/products",
    "/map",
    "/subscribe",
    ...categories.map((category) => "/products?category=" + category.id),
    ...products.map((product) => "/products/" + product.id),
  ];
  for (const banner of home.banners) expect(links).toContain(banner.href);
  for (const section of home.collections)
    expect(section.products.length).toBeGreaterThan(0);
  for (const category of categories)
    expect(products.some((p) => p.categoryId === category.id)).toBe(true);
  for (const product of products) {
    const values = product.skus.flatMap((sku) =>
      sku.options.map((option) => option.value),
    );
    for (const { value, image } of product.detail.swatches) {
      expect(values).toContain(value);
      if (image) expect(product.images.map((i) => i.url)).toContain(image);
    }
  }
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
});

it("has every picture file and stays inside the limits of the admin form", () => {
  for (const file of Object.values(samplePhotos()))
    expect(existsSync(file), file).toBe(true);
  const absolute = JSON.stringify(products.map((p) => p.detail)).replaceAll(
    '"/sample/',
    '"https://assets.invalid/',
  );
  for (const detail of JSON.parse(absolute))
    expect(productDetailSchema.parse(detail)).toEqual(detail);
});

it("puts every coffee somewhere on the taste map and finds it from its own spot", () => {
  const beans = placed(products);
  expect(beans.length).toBeGreaterThanOrEqual(3);
  for (const bean of beans)
    expect(nearest(products, bean.detail.taste)[0].id).toBe(bean.id);
  const spots = beans.map(({ detail: { taste } }) => `${taste.x}-${taste.y}`);
  expect(new Set(spots).size).toBe(beans.length);
  if (home.subscriptionId)
    expect(products.map((p) => p.id)).toContain(home.subscriptionId);
});

it("keeps small text readable on every origin color", () => {
  const colors = [
    PLAIN,
    ...products.flatMap((product) => product.detail.color ?? []),
    ...home.banners.flatMap((banner) => banner.color ?? []),
  ];
  for (const color of colors)
    expect(contrast(color, inkOn(color)), color).toBeGreaterThanOrEqual(4.5);
});

it("uses each photo at the ratio of its place", async () => {
  const views = [
    ...products.flatMap(({ images, detail }) => [
      ...images,
      ...detail.scenes.map((scene) => scene.image),
    ]),
    ...home.banners.map((banner) => banner.image),
  ];
  for (const { url, width, height } of views) {
    const real = await sharp("public" + url).metadata();
    expect([real.width, real.height], url).toEqual([width, height]);
  }
  for (const { image, mobileImage } of [...home.banners, ...home.collections])
    if (mobileImage) {
      expect(image!.width).toBeGreaterThan(image!.height);
      expect(mobileImage.width / mobileImage.height).toBeCloseTo(4 / 5, 2);
    }
  // 상품의 첫 사진은 산지의 색 위에 서므로 배경이 투명해야 한다.
  for (const { images } of products)
    expect((await sharp("public" + images[0].url).stats()).isOpaque).toBe(
      false,
    );
});

it("filters by category and searches names without spaces", async () => {
  const find = async (search: string, categoryId?: string) =>
    (
      await sampleCatalog.findAll(
        { search, categoryId, status: "" },
        { page: 1, limit: 50 },
      )
    ).items;
  const [first] = products;
  expect((await find(first.name.replaceAll(" ", ""))).map((p) => p.id)).toEqual(
    [first.id],
  );
  expect(await find("", first.categoryId!)).toEqual(
    products.filter((p) => p.categoryId === first.categoryId),
  );
  expect(await sampleCatalog.find("없는 상품")).toBeNull();
});

it.each([
  ["saved", false],
  ["blocked", true],
])(
  "keeps the cart and orders in the browser when storage is %s",
  async (_name, blocked) => {
    browser(blocked);
    await sampleCart.setQuantity(products[0].skus[0].id, 2);
    const cart = await sampleCart.find();
    expect(cart.items).toMatchObject([
      { productId: products[0].id, quantity: 2, purchasable: true },
    ]);
    expect(cart.total).toBe(cart.subtotal + cart.shippingFee);
    await expect(
      sampleCart.setQuantity(products[0].skus[0].id, 1000),
    ).rejects.toThrow("까지 담을 수 있어요");

    const id = await sampleOrders.place();
    expect((await sampleCart.find()).items).toEqual([]);
    expect(await sampleOrders.find(id)).toMatchObject({
      total: cart.total,
      paymentLabel: "결제 없음",
      items: [{ name: products[0].name, quantity: 2 }],
    });
    await expect(sampleOrders.place()).rejects.toThrow("장바구니");
  },
);

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});
