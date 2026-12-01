"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { syncLatestQuotes } from "@/app/actions/quotes";
import { isMarketHours } from "@/lib/market-hours";

/**
 * 打開股票頁就抓最新股價，抓完直接更新畫面（不用再進來一次才看到）。
 * 開盤時間每分鐘再抓一次。
 */
export function QuoteAutoSync({ needsSync, intervalMs = 60_000 }: { needsSync: boolean; intervalMs?: number }) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const busy = useRef(false);
  // 只看第一次進頁面時的狀態，之後畫面更新不再觸發
  const initial = useRef(needsSync);

  useEffect(() => {
    async function sync() {
      if (busy.current || document.visibilityState === "hidden") return;
      busy.current = true;
      setSyncing(true);
      try {
        await syncLatestQuotes();
        router.refresh();
      } catch {
      } finally {
        busy.current = false;
        setSyncing(false);
      }
    }

    if (initial.current || isMarketHours()) void sync();
    const timer = setInterval(() => {
      if (isMarketHours()) void sync();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [router, intervalMs]);

  if (!syncing) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/10 bg-zinc-900/90 px-3 py-1.5 text-xs text-zinc-300 shadow-lg backdrop-blur">
      更新股價中…
    </div>
  );
}
