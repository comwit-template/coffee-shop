"use client";
import Link from "next/link";
import { storefrontText } from "@/lib/ui-text";
import { useHydrated } from "@/lib/use-hydrated";
import { useCatalog } from "@/services/app/state/catalog";

/** 정기배송으로 가는 메뉴. 관리자에서 정기배송 상품을 정하지 않은 가게에는 나오지 않는다. */
export function SubscribeLink() {
  const home = useCatalog((s) => s.home.load()).data;
  const hydrated = useHydrated();
  if (hydrated && home && !home.subscriptionId) return null;
  return <Link href="/subscribe">{storefrontText.pages.subscribe}</Link>;
}
