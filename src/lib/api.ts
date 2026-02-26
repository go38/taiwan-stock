import { StockApiResponse, StockListApiResponse, BatchStockApiResponse } from './types';

export async function fetchStock(code: string): Promise<StockApiResponse> {
  const res = await fetch(`/api/stock/${encodeURIComponent(code)}`);
  return res.json();
}

export async function fetchStockList(): Promise<StockListApiResponse> {
  const res = await fetch('/api/stock-list');
  return res.json();
}

export async function fetchStocksBatch(
  codes: Array<{ code: string; market: 'tse' | 'otc' }>
): Promise<BatchStockApiResponse> {
  const codesParam = codes.map((c) => `${c.market}_${c.code}`).join(',');
  const res = await fetch(`/api/stocks?codes=${encodeURIComponent(codesParam)}`);
  return res.json();
}
