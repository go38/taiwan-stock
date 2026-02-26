'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchStocksBatch } from '@/lib/api';
import { StockData } from '@/lib/types';
import { useWatchlistStore } from '@/stores/useWatchlistStore';

export function useWatchlistQuery() {
  const items = useWatchlistStore((s) => s.items);

  return useQuery<StockData[]>({
    queryKey: ['watchlist-batch', items.map((i) => `${i.market}_${i.code}`).join(',')],
    queryFn: async () => {
      const res = await fetchStocksBatch(items);
      if (!res.success || !res.data) throw new Error('批次查詢失敗');

      // Reorder to match watchlist order
      const dataMap = new Map(res.data.map((d) => [d.code, d]));
      const ordered: StockData[] = [];
      for (const item of items) {
        const stock = dataMap.get(item.code);
        if (stock) ordered.push(stock);
      }
      return ordered;
    },
    enabled: items.length > 0,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && data.length > 0 && data[0].isMarketOpen) return 30_000;
      return false;
    },
    staleTime: 10_000,
  });
}
