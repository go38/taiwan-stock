import { NextResponse } from 'next/server';
import { resolveStock } from '@/lib/stockResolver';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  // Validate stock code: 4-6 digit number
  if (!/^\d{4,6}$/.test(code)) {
    return NextResponse.json(
      { success: false, error: '請輸入有效的股票代號（4-6位數字）' },
      { status: 400 }
    );
  }

  try {
    const data = await resolveStock(code);

    if (!data) {
      return NextResponse.json(
        { success: false, error: `找不到股票代號 ${code} 的資料` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { success: false, error: '取得股票資料時發生錯誤，請稍後再試' },
      { status: 500 }
    );
  }
}
