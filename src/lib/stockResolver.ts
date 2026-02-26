import { StockData } from './types';
import { fetchTwseStock } from './twse';
import { fetchTpexStock } from './tpex';

// In-memory cache with 10s TTL
const cache = new Map<string, { data: StockData; timestamp: number }>();
const CACHE_TTL = 10_000; // 10 seconds

function getCached(code: string): StockData | null {
  const entry = cache.get(code);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data;
  }
  cache.delete(code);
  return null;
}

function setCache(code: string, data: StockData): void {
  cache.set(code, { data, timestamp: Date.now() });
}

async function fetchWithRetry(
  fn: () => Promise<StockData | null>,
  retries = 3,
  delay = 1000
): Promise<StockData | null> {
  for (let i = 0; i < retries; i++) {
    try {
      const result = await fn();
      if (result) return result;
      return null; // Not found, don't retry
    } catch {
      if (i === retries - 1) return null;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  return null;
}

export async function resolveStock(code: string): Promise<StockData | null> {
  // Check cache first
  const cached = getCached(code);
  if (cached) return cached;

  // Try TWSE first
  let result = await fetchWithRetry(() => fetchTwseStock(code));

  // If not found on TWSE, try TPEX
  if (!result) {
    result = await fetchWithRetry(() => fetchTpexStock(code));
  }

  if (result) {
    setCache(code, result);
  }

  return result;
}
