export interface StockData {
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  updateTime: string;
  market: 'tse' | 'otc';
  isMarketOpen: boolean;
}

export interface StockListItem {
  code: string;
  name: string;
  market: 'tse' | 'otc';
}

export interface StockApiResponse {
  success: boolean;
  data?: StockData;
  error?: string;
}

export interface StockListApiResponse {
  success: boolean;
  data?: StockListItem[];
  error?: string;
}

export interface WatchlistItem {
  code: string;
  market: 'tse' | 'otc';
}

export interface BatchStockApiResponse {
  success: boolean;
  data?: StockData[];
  errors?: Array<{ code: string; error: string }>;
}

export interface AlertCondition {
  upperLimit: number | null;
  lowerLimit: number | null;
}

export type AlertConfigMap = Record<string, AlertCondition>;

export interface AlertNotification {
  id: string;
  code: string;
  name: string;
  type: 'upper' | 'lower';
  targetPrice: number;
  currentPrice: number;
  changePercent: number;
  timestamp: number;
}
