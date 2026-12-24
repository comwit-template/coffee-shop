"use client";
import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** 이 화면의 주소 조건. 다른 화면으로 넘어가는 동안에는 마지막 값을 그대로 써서, 나가는 화면이 바뀌어 보이지 않는다. */
export function usePageParams(page: string): URLSearchParams {
  const path = usePathname();
  const live = useSearchParams().toString();
  const [kept, setKept] = useState(live);
  const here = path === page;
  if (here && kept !== live) setKept(live);
  return new URLSearchParams(here ? live : kept);
}
