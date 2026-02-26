'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchStockList } from '@/lib/api';
import { StockListItem } from '@/lib/types';

export function useStockList() {
  return useQuery<StockListItem[]>({
    queryKey: ['stock-list'],
    queryFn: async () => {
      const res = await fetchStockList();
      if (!res.success || !res.data) throw new Error(res.error);
      return res.data;
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 24 * 60 * 60 * 1000,
  });
}
