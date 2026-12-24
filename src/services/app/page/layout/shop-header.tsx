"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, ShoppingBag, UserRound } from "lucide-react";
import { useMobile } from "@comwit/ui";
import { Button } from "@/lib/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/lib/components/ui/dialog";
import { Input } from "@/lib/components/ui/input";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { useHydrated } from "@/lib/use-hydrated";
import { SubscribeLink } from "@/services/app/_components/subscribe-link";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation showMenu /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation showMenu={!isMobile} />;
}

function StoreNavigation({ showMenu }: { showMenu: boolean }) {
  return (
    <header className="shop-header">
      {showMenu ? <Menu /> : <SearchButton />}
      <Link href="/" className="shop-wordmark ff-logo">
        {shopInfo.wordmark}
      </Link>
      <div className="ff-tools">
        {showMenu && (
          <>
            <SearchButton />
            <Link href="/account" aria-label="내 계정">
              <UserRound />
            </Link>
          </>
        )}
        <CartLink />
      </div>
    </header>
  );
}

function Menu() {
  return (
    <nav aria-label="쇼핑 메뉴">
      <Link href="/products">{text.allProducts}</Link>
      <Link href="/map">{text.pages.map}</Link>
      <SubscribeLink />
    </nav>
  );
}

function CartLink() {
  const me = useUser((s) => s.me?.data);
  const cart = useCart((s) => (me ? s.cart.load(me.id) : s.cart)?.data);
  const hydrated = useHydrated();
  const count = !hydrated
    ? 0
    : (cart?.items?.reduce((sum, line) => sum + line.quantity, 0) ?? 0);
  return (
    <Link href="/cart" aria-label={count ? `장바구니 ${count}개` : "장바구니"}>
      <ShoppingBag />
      {count > 0 && <b>{count}</b>}
    </Link>
  );
}

function SearchButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <Button
        variant="plain"
        size="none"
        className="ff-search-button"
        aria-label={text.searchProducts}
        onClick={() => setOpen(true)}
      >
        <Search />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined} className="ff-search">
          <DialogTitle>{text.searchProducts}</DialogTitle>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const query = String(
                new FormData(event.currentTarget).get("search") ?? "",
              ).trim();
              setOpen(false);
              router.push(
                query
                  ? "/products?search=" + encodeURIComponent(query)
                  : "/products",
              );
            }}
          >
            <Input
              bare
              name="search"
              autoFocus
              maxLength={120}
              aria-label={text.searchProducts}
              placeholder="예가체프, 블렌드, 드립백"
            />
            <Button
              variant="plain"
              size="none"
              type="submit"
              aria-label={text.search}
            >
              <Search />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
