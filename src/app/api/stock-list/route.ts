import { NextResponse } from 'next/server';
import { StockListItem } from '@/lib/types';

let cachedList: StockListItem[] | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

async function fetchStockList(): Promise<StockListItem[]> {
  // Check cache
  if (cachedList && Date.now() - cacheTimestamp < CACHE_TTL) {
    return cachedList;
  }

  const results: StockListItem[] = [];

  // Fetch TWSE listed stocks
  try {
    const twseRes = await fetch(
      'https://openapi.twse.com.tw/v1/opendata/t187ap03_L',
      { signal: AbortSignal.timeout(10000) }
    );
    if (twseRes.ok) {
      const twseData: Array<{
        公司代號: string;
        公司簡稱: string;
      }> = await twseRes.json();
      for (const item of twseData) {
        if (item['公司代號'] && item['公司簡稱']) {
          results.push({
            code: item['公司代號'].trim(),
            name: item['公司簡稱'].trim(),
            market: 'tse',
          });
        }
      }
    }
  } catch {
    // Continue even if TWSE fails
  }

  // Fetch TPEX OTC stocks
  try {
    const tpexRes = await fetch(
      'https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O',
      { signal: AbortSignal.timeout(10000) }
    );
    if (tpexRes.ok) {
      const tpexData: Array<{
        SecuritiesCompanyCode: string;
        CompanyAbbreviation: string;
      }> = await tpexRes.json();
      for (const item of tpexData) {
        if (item.SecuritiesCompanyCode && item.CompanyAbbreviation) {
          results.push({
            code: item.SecuritiesCompanyCode.trim(),
            name: item.CompanyAbbreviation.trim(),
            market: 'otc',
          });
        }
      }
    }
  } catch {
    // Continue even if TPEX fails
  }

  if (results.length > 0) {
    cachedList = results;
    cacheTimestamp = Date.now();
  }

  return results;
}

export async function GET() {
  try {
    const data = await fetchStockList();
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { success: false, error: '取得股票列表時發生錯誤' },
      { status: 500 }
    );
  }
}
