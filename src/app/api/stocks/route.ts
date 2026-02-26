import { NextRequest, NextResponse } from 'next/server';
import { StockData } from '@/lib/types';
import { isTradingHours } from '@/lib/tradingHours';

interface MisStockItem {
  c: string;
  n: string;
  z: string;
  y: string;
  o: string;
  h: string;
  l: string;
  v: string;
  t: string;
  d: string;
  ex: string;
}

interface MisTwseResponse {
  msgArray?: MisStockItem[];
  rtcode?: string;
}

function parseFloat_(val: string): number {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
}

function parseStockItem(stock: MisStockItem): StockData {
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
    market: stock.ex === 'tse' ? 'tse' : 'otc',
    isMarketOpen: isTradingHours(),
  };
}

export async function GET(request: NextRequest) {
  const codes = request.nextUrl.searchParams.get('codes');

  if (!codes) {
    return NextResponse.json(
      { success: false, error: '請提供 codes 參數' },
      { status: 400 }
    );
  }

  const codeList = codes.split(',').map((c) => c.trim()).filter(Boolean);

  if (codeList.length === 0) {
    return NextResponse.json(
      { success: false, error: '請提供至少一個股票代號' },
      { status: 400 }
    );
  }

  if (codeList.length > 50) {
    return NextResponse.json(
      { success: false, error: '最多查詢 50 支股票' },
      { status: 400 }
    );
  }

  // Validate format: each code should be like tse_2330 or otc_6488
  for (const code of codeList) {
    if (!/^(tse|otc)_\d{4,6}$/.test(code)) {
      return NextResponse.json(
        { success: false, error: `無效的代號格式: ${code}` },
        { status: 400 }
      );
    }
  }

  try {
    // Build ex_ch parameter: tse_2330.tw|otc_6488.tw
    const exCh = codeList.map((c) => `${c}.tw`).join('|');
    const url = `https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=${exCh}&_=${Date.now()}`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: '取得股票資料失敗' },
        { status: 502 }
      );
    }

    const apiData: MisTwseResponse = await res.json();

    if (!apiData.msgArray) {
      return NextResponse.json(
        { success: true, data: [], errors: [] }
      );
    }

    const data: StockData[] = apiData.msgArray.map(parseStockItem);

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { success: false, error: '取得股票資料時發生錯誤，請稍後再試' },
      { status: 500 }
    );
  }
}
