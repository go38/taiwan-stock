import { StockData } from './types';
import { isTradingHours } from './tradingHours';

interface MisTwseResponse {
  msgArray?: Array<{
    c: string;   // stock code
    n: string;   // stock name
    z: string;   // current price
    y: string;   // yesterday close
    o: string;   // open
    h: string;   // high
    l: string;   // low
    v: string;   // volume (lots)
    t: string;   // time HH:MM:SS
    d: string;   // date YYYYMMDD
  }>;
  rtcode?: string;
}

function parseFloat_(val: string): number {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
}

export async function fetchTwseStock(code: string): Promise<StockData | null> {
  const url = `https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=tse_${code}.tw&_=${Date.now()}`;

  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json',
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) return null;

  const data: MisTwseResponse = await res.json();

  if (!data.msgArray || data.msgArray.length === 0) return null;

  const stock = data.msgArray[0];

  // If z is "-" it means no trade yet, use yesterday close
  const price = stock.z === '-' ? parseFloat_(stock.y) : parseFloat_(stock.z);
  const previousClose = parseFloat_(stock.y);
  const change = price - previousClose;
  const changePercent = previousClose !== 0
    ? (change / previousClose) * 100
    : 0;

  return {
    code: stock.c,
    name: stock.n,
    price,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    volume: parseInt(stock.v, 10) || 0,
    open: parseFloat_(stock.o),
    high: parseFloat_(stock.h),
    low: parseFloat_(stock.l),
    previousClose,
    updateTime: stock.t && stock.d
      ? `${stock.d.slice(0, 4)}/${stock.d.slice(4, 6)}/${stock.d.slice(6, 8)} ${stock.t}`
      : '',
    market: 'tse',
    isMarketOpen: isTradingHours(),
  };
}
