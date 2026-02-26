'use client';

import { useEffect, useRef } from 'react';
import { StockData, AlertConfigMap, AlertNotification } from '@/lib/types';

const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes

interface UseAlertCheckerParams {
  stockData: StockData[] | undefined;
  alertConfigs: AlertConfigMap;
  onAlert: (notification: AlertNotification) => void;
}

export function useAlertChecker({
  stockData,
  alertConfigs,
  onAlert,
}: UseAlertCheckerParams) {
  const cooldownMap = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (!stockData || stockData.length === 0) return;

    for (const stock of stockData) {
      const config = alertConfigs[stock.code];
      if (!config) continue;
      if (stock.price <= 0) continue;

      const now = Date.now();

      // Check upper limit
      if (config.upperLimit !== null && stock.price >= config.upperLimit) {
        const cooldownKey = `${stock.code}_upper`;
        const lastTriggered = cooldownMap.current.get(cooldownKey) ?? 0;
        if (now - lastTriggered >= COOLDOWN_MS) {
          cooldownMap.current.set(cooldownKey, now);
          onAlert({
            id: `${stock.code}_upper_${now}`,
            code: stock.code,
            name: stock.name,
            type: 'upper',
            targetPrice: config.upperLimit,
            currentPrice: stock.price,
            changePercent: stock.changePercent,
            timestamp: now,
          });
        }
      }

      // Check lower limit
      if (config.lowerLimit !== null && stock.price <= config.lowerLimit) {
        const cooldownKey = `${stock.code}_lower`;
        const lastTriggered = cooldownMap.current.get(cooldownKey) ?? 0;
        if (now - lastTriggered >= COOLDOWN_MS) {
          cooldownMap.current.set(cooldownKey, now);
          onAlert({
            id: `${stock.code}_lower_${now}`,
            code: stock.code,
            name: stock.name,
            type: 'lower',
            targetPrice: config.lowerLimit,
            currentPrice: stock.price,
            changePercent: stock.changePercent,
            timestamp: now,
          });
        }
      }
    }
  }, [stockData, alertConfigs, onAlert]);
}
