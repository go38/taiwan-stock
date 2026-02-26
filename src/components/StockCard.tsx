'use client';

import { StockData } from '@/lib/types';
import RefreshTimer from './RefreshTimer';

interface StockCardProps {
  data: StockData;
  onAddToWatchlist?: () => void;
  isInWatchlist?: boolean;
}

function formatNumber(n: number): string {
  return n.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatVolume(v: number): string {
  return v.toLocaleString('zh-TW');
}

function getChangeColor(change: number): string {
  if (change > 0) return 'text-red-500 dark:text-red-400';
  if (change < 0) return 'text-green-600 dark:text-green-400';
  return 'text-muted';
}

function getChangeBgColor(change: number): string {
  if (change > 0) return 'bg-red-500/10';
  if (change < 0) return 'bg-green-500/10';
  return 'bg-muted/10';
}

function getChangeSymbol(change: number): string {
  if (change > 0) return '+';
  return '';
}

export default function StockCard({ data, onAddToWatchlist, isInWatchlist }: StockCardProps) {
  const changeColor = getChangeColor(data.change);
  const changeBg = getChangeBgColor(data.change);
  const changeSymbol = getChangeSymbol(data.change);

  const detailItems = [
    { label: '開盤', value: formatNumber(data.open) },
    { label: '昨收', value: formatNumber(data.previousClose) },
    { label: '最高', value: formatNumber(data.high), color: data.high > data.previousClose ? 'text-red-500 dark:text-red-400' : data.high < data.previousClose ? 'text-green-600 dark:text-green-400' : '' },
    { label: '最低', value: formatNumber(data.low), color: data.low > data.previousClose ? 'text-red-500 dark:text-red-400' : data.low < data.previousClose ? 'text-green-600 dark:text-green-400' : '' },
    { label: '成交量', value: `${formatVolume(data.volume)} 張` },
    { label: '市場', value: data.market === 'tse' ? '上市' : '上櫃' },
  ];

  return (
    <div className="w-full max-w-lg mx-auto rounded-2xl border border-card-border bg-card-bg p-6 shadow-sm transition-all">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-lg font-bold">{data.code}</span>
          <span className="text-base text-muted">{data.name}</span>
        </div>
        <div className="flex items-center gap-2">
          {onAddToWatchlist && (
            <button
              onClick={onAddToWatchlist}
              disabled={isInWatchlist}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                isInWatchlist
                  ? 'bg-yellow-500/15 text-yellow-500 cursor-default'
                  : 'bg-blue-500/15 text-blue-500 hover:bg-blue-500/25'
              }`}
              aria-label={isInWatchlist ? '已在自選股' : '加入自選股'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z" clipRule="evenodd" />
              </svg>
              {isInWatchlist ? '已加入' : '加入自選'}
            </button>
          )}
          <RefreshTimer isMarketOpen={data.isMarketOpen} lastUpdated={data.updateTime} />
        </div>
      </div>

      {/* Price section */}
      <div className="mb-5">
        <div className={`text-4xl font-bold tabular-nums ${changeColor}`}>
          {formatNumber(data.price)}
        </div>
        <div className={`mt-1.5 inline-flex items-center gap-2 px-2.5 py-1 rounded-lg ${changeBg}`}>
          <span className={`text-sm font-semibold tabular-nums ${changeColor}`}>
            {changeSymbol}{formatNumber(data.change)}
          </span>
          <span className={`text-sm font-semibold tabular-nums ${changeColor}`}>
            ({changeSymbol}{data.changePercent.toFixed(2)}%)
          </span>
        </div>
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm border-t border-card-border pt-4">
        {detailItems.map((item) => (
          <div key={item.label} className="flex justify-between">
            <span className="text-muted">{item.label}</span>
            <span className={`font-medium tabular-nums ${item.color || ''}`}>{item.value}</span>
          </div>
        ))}
      </div>

      {/* Update time */}
      {data.updateTime && (
        <div className="mt-4 pt-3 border-t border-card-border text-xs text-muted text-right">
          最後更新：{data.updateTime}
        </div>
      )}
    </div>
  );
}
