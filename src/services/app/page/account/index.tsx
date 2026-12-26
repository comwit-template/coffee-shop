"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { shopInfo } from "@/lib/shop-info";
import { useUser } from "@/services/app/state/user";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { sampleShop } from "@/lib/shop-mode";
export default function Account() {
  const user = useUser((s) => ({
    me: s.me.data,
    busy: s.isLoading,
    actions: s.actions,
  }));
  return (
    <AppScreen>
      <main className="shop-section ff-narrow">
        <h1 className="shop-page-title">내 계정</h1>
        {user.me ? (
          <div className="space-y-6">
            {!sampleShop && <p>{user.me.name}</p>}
            <ul className="ff-links">
              <li>
                <Link href="/account/orders">
                  주문 내역 <ChevronRight />
                </Link>
              </li>
              <li>
                <Link href="/cart">
                  장바구니 <ChevronRight />
                </Link>
              </li>
              <li>
                <Link href="/map">
                  맛 지도 <ChevronRight />
                </Link>
              </li>
              {!sampleShop && (
                <li>
                  <a href={`mailto:${shopInfo.email}`}>
                    고객센터 <small>{shopInfo.email}</small>
                  </a>
                </li>
              )}
            </ul>
            {sampleShop ? (
              <p className="text-body-sm text-soft-foreground">
                로그인 없이 이 브라우저에서 저장한 최근 견본 주문 10건을 볼 수
                있습니다.
              </p>
            ) : (
              <Button
                variant="outline"
                disabled={user.busy}
                onClick={() => void user.actions.signOut()}
              >
                로그아웃
              </Button>
            )}
          </div>
        ) : (
          <div className="flex gap-3">
            <Button size="lg" asChild>
              <Link href="/login">로그인</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/signup">회원가입</Link>
            </Button>
          </div>
        )}
      </main>
    </AppScreen>
  );
}
