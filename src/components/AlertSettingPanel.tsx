'use client';

import { useState, useEffect } from 'react';
import { AlertCondition } from '@/lib/types';

interface AlertSettingPanelProps {
  code: string;
  name: string;
  currentPrice: number;
  alertConfig: AlertCondition | undefined;
  onSave: (code: string, condition: AlertCondition) => void;
  onClear: (code: string) => void;
}

export default function AlertSettingPanel({
  code,
  name,
  currentPrice,
  alertConfig,
  onSave,
  onClear,
}: AlertSettingPanelProps) {
  const [upperLimit, setUpperLimit] = useState('');
  const [lowerLimit, setLowerLimit] = useState('');

  useEffect(() => {
    setUpperLimit(alertConfig?.upperLimit?.toString() ?? '');
    setLowerLimit(alertConfig?.lowerLimit?.toString() ?? '');
  }, [alertConfig]);

  const handleSave = () => {
    const upper = upperLimit.trim() === '' ? null : parseFloat(upperLimit);
    const lower = lowerLimit.trim() === '' ? null : parseFloat(lowerLimit);

    if (upper !== null && isNaN(upper)) return;
    if (lower !== null && isNaN(lower)) return;

    onSave(code, { upperLimit: upper, lowerLimit: lower });
  };

  const handleClear = () => {
    setUpperLimit('');
    setLowerLimit('');
    onClear(code);
  };

  const hasConfig = alertConfig && (alertConfig.upperLimit !== null || alertConfig.lowerLimit !== null);

  return (
    <div className="px-4 py-3 border-b border-card-border bg-card-border/5" onClick={(e) => e.stopPropagation()}>
      <div className="text-xs text-muted mb-2">
        {code} {name} 價格提醒設定（現價 ${currentPrice.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}）
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <label className="flex items-center gap-1.5 text-sm">
          <span className="text-red-500">突破</span>
          <input
            type="number"
            value={upperLimit}
            onChange={(e) => setUpperLimit(e.target.value)}
            placeholder="上限價"
            className="w-24 px-2 py-1 text-sm rounded-md border border-input-border bg-input-bg focus:outline-none focus:ring-1 focus:ring-blue-500"
            step="any"
            min="0"
          />
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <span className="text-green-500">跌破</span>
          <input
            type="number"
            value={lowerLimit}
            onChange={(e) => setLowerLimit(e.target.value)}
            placeholder="下限價"
            className="w-24 px-2 py-1 text-sm rounded-md border border-input-border bg-input-bg focus:outline-none focus:ring-1 focus:ring-blue-500"
            step="any"
            min="0"
          />
        </label>
        <button
          onClick={handleSave}
          className="px-3 py-1 text-xs font-medium rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors"
        >
          儲存
        </button>
        {hasConfig && (
          <button
            onClick={handleClear}
            className="px-3 py-1 text-xs font-medium rounded-md border border-card-border text-muted hover:text-foreground transition-colors"
          >
            清除提醒
          </button>
        )}
      </div>
    </div>
  );
}
