import type { StorefrontAPI } from "@/services/app/api/storefront";
import { defaultTasteMap, emptyStorefront } from "@/lib/storefront";
import { mockApi } from "../runtime";
export const storefront = {
  find: mockApi<StorefrontAPI["find"]>((db) => ({
    name: db.settings.name,
    banners: db.storefront.banners.filter((banner) => banner.enabled),
    categories: db.categories,
    tasteMap: db.storefront.tasteMap ?? defaultTasteMap,
    roast: db.storefront.roast ?? emptyStorefront().roast,
    subscriptionId: db.storefront.subscriptionId,
    collections: db.storefront.collections
      .map((section) => ({
        title: section.title,
        image: section.image,
        mobileImage: section.mobileImage,
        products: section.productIds.flatMap((id) =>
          db.products.filter(
            (product) => product.id === id && product.status === "active",
          ),
        ),
      }))
      .filter((section) => section.products.length > 0),
  })),
} satisfies StorefrontAPI;
