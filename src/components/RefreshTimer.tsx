'use client';

import { useEffect, useState } from 'react';

interface RefreshTimerProps {
  isMarketOpen: boolean;
  lastUpdated: string;
}

export default function RefreshTimer({
  isMarketOpen,
  lastUpdated,
}: RefreshTimerProps) {
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (!isMarketOpen) return;
    setCountdown(30);
    const interval = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isMarketOpen, lastUpdated]);

  if (!isMarketOpen) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted/20 text-muted">
        <span className="w-1.5 h-1.5 rounded-full bg-muted" />
        已收盤
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/15 text-green-500">
      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
      {countdown}s 後更新
    </span>
  );
}
