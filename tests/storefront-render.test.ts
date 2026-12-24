import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { StorefrontView } from "@/lib/storefront";
const state = vi.hoisted(() => ({
  home: {
    name: "Shop",
    banners: [],
    collections: [],
    categories: [],
    tasteMap: { left: "산미", right: "단맛", top: "가벼움", bottom: "묵직함" },
    roast: { days: [], closed: [], note: "" },
  } as StorefrontView,
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({
      home: {
        suspend: () => ({ data: state.home }),
        load: () => ({ data: state.home }),
      },
    }),
}));
import { emptyStorefront } from "@/lib/storefront";
import { HomeContent } from "@/services/app/page/home/content";
it("puts administrator banners before the real shopping content and omits the banner container when absent", () => {
  state.home = {
    ...emptyStorefront(),
    name: "Shop",
    banners: [
      {
        image: { url: "/test-banner.webp", width: 1200, height: 600 },
        alt: "Registered banner",
        href: "/products",
        enabled: true,
      },
    ],
    collections: [],
    categories: [
      {
        id: "category",
        name: "Registered category",
        slug: "category",
        image: null,
      },
    ],
  };
  const render = () =>
    renderToStaticMarkup(
      createElement(HomeContent, {
        newArrivals: createElement(
          "section",
          { "data-testid": "products" },
          "Products",
        ),
      }),
    );
  const html = render();
  expect(html.indexOf('aria-label="스토어 배너"')).toBeLessThan(
    html.indexOf('data-testid="products"'),
  );
  expect(html).toContain('alt="Registered banner"');
  expect(html).toContain('href="/products"');
  state.home.banners = [];
  const empty = render();
  expect(empty).not.toContain("shop-banners");
  expect(empty).not.toContain("<img");
  expect(empty).toContain('data-testid="products"');
});
