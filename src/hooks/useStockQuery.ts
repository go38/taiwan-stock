'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchStock } from '@/lib/api';
import { StockData } from '@/lib/types';

export function useStockQuery(code: string | null) {
  return useQuery<StockData>({
    queryKey: ['stock', code],
    queryFn: async () => {
      if (!code) throw new Error('No stock code');
      const res = await fetchStock(code);
      if (!res.success || !res.data) throw new Error(res.error);
      return res.data;
    },
    enabled: !!code,
    refetchInterval: (query) => {
      const data = query.state.data as StockData | undefined;
      if (data?.isMarketOpen) return 30_000;
      return false;
    },
    staleTime: 10_000,
  });
}
