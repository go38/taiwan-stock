'use client';

import { useState, useCallback } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SearchBar from '@/components/SearchBar';
import StockCard from '@/components/StockCard';
import StockCardSkeleton from '@/components/StockCardSkeleton';
import WatchlistTable from '@/components/WatchlistTable';
import WatchlistEmpty from '@/components/WatchlistEmpty';
import ConfirmDialog from '@/components/ConfirmDialog';
import Toast from '@/components/Toast';
import RefreshTimer from '@/components/RefreshTimer';
import AlertToastContainer, { AlertToastItem } from '@/components/AlertToast';
import NotificationBanner from '@/components/NotificationBanner';
import { useStockQuery } from '@/hooks/useStockQuery';
import { useWatchlistQuery } from '@/hooks/useWatchlistQuery';
import { useWatchlistStore } from '@/stores/useWatchlistStore';
import { useAlertStore } from '@/stores/useAlertStore';
import { useAlertChecker } from '@/hooks/useAlertChecker';
import { sendSystemNotification } from '@/lib/notification';
import { AlertNotification } from '@/lib/types';

type Tab = 'search' | 'watchlist';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('search');
  const [stockCode, setStockCode] = useState<string | null>(null);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [alertToasts, setAlertToasts] = useState<AlertToastItem[]>([]);
  const [flashingCodes, setFlashingCodes] = useState<Set<string>>(new Set());

  const { data, isLoading, isError, error } = useStockQuery(stockCode);
  const watchlistQuery = useWatchlistQuery();
  const { items, addItem, removeItem, clearAll, reorder, hasItem } = useWatchlistStore();
  const { configs: alertConfigs, setAlert, removeAlert, clearAll: clearAllAlerts, hasActiveAlert } = useAlertStore();

  const handleAlertTriggered = useCallback((notification: AlertNotification) => {
    // Add page toast
    setAlertToasts((prev) => {
      const next = [...prev, { id: notification.id, notification }];
      // Keep only last 10 to prevent unbounded growth
      return next.slice(-10);
    });

    // Add flashing
    setFlashingCodes((prev) => {
      const next = new Set(prev);
      next.add(notification.code);
      return next;
    });

    // Send system notification if page not visible or always
    sendSystemNotification(notification, () => {
      setActiveTab('watchlist');
    });
  }, []);

  useAlertChecker({
    stockData: watchlistQuery.data,
    alertConfigs,
    onAlert: handleAlertTriggered,
  });

  const handleAddToWatchlist = useCallback(() => {
    if (!data) return;
    const success = addItem({ code: data.code, market: data.market });
    if (!success) {
      if (hasItem(data.code)) {
        setToast({ visible: true, message: '此股票已在自選股清單中' });
      } else {
        setToast({ visible: true, message: '已達上限 50 支，請先移除部分自選股' });
      }
    } else {
      setToast({ visible: true, message: `已將 ${data.code} ${data.name} 加入自選股` });
    }
  }, [data, addItem, hasItem]);

  const handleRemoveItem = useCallback((code: string) => {
    setRemoveTarget(code);
  }, []);

  const handleConfirmRemove = useCallback(() => {
    if (!removeTarget) return;
    removeItem(removeTarget);
    removeAlert(removeTarget);
    setRemoveTarget(null);
  }, [removeTarget, removeItem, removeAlert]);

  const handleClearAll = useCallback(() => {
    clearAll();
    clearAllAlerts();
    setShowClearDialog(false);
  }, [clearAll, clearAllAlerts]);

  const handleDismissAlertToast = useCallback((id: string) => {
    setAlertToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleDismissFlash = useCallback((code: string) => {
    setFlashingCodes((prev) => {
      const next = new Set(prev);
      next.delete(code);
      return next;
    });
  }, []);

  const handleClickAlertToast = useCallback((notification: AlertNotification) => {
    setActiveTab('watchlist');
    handleDismissAlertToast(notification.id);
  }, [handleDismissAlertToast]);

  // Find first stock data for market status (used by refresh timer)
  const firstWatchlistStock = watchlistQuery.data?.[0];

  return (
    <div className="flex flex-col min-h-screen">
      <NotificationBanner />
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        watchlistCount={items.length}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        {/* ===== Search Tab ===== */}
        {activeTab === 'search' && (
          <>
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                台灣股市即時報價
              </h2>
              <p className="text-muted text-sm sm:text-base">
                輸入股票代號或名稱，即時查詢上市櫃股票行情
              </p>
            </div>

            <div className="mb-8">
              <SearchBar onSearch={setStockCode} />
            </div>

            <div>
              {isLoading && <StockCardSkeleton />}

              {isError && (
                <div className="w-full max-w-lg mx-auto rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-6 text-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    className="w-10 h-10 mx-auto mb-3 text-red-500"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <p className="text-red-600 dark:text-red-400 font-medium">
                    {(error as Error)?.message || '查詢失敗，請稍後再試'}
                  </p>
                  <p className="text-sm text-muted mt-2">
                    請確認股票代號是否正確，或稍後重新查詢
                  </p>
                </div>
              )}

              {data && !isLoading && (
                <StockCard
                  data={data}
                  onAddToWatchlist={handleAddToWatchlist}
                  isInWatchlist={hasItem(data.code)}
                />
              )}

              {!stockCode && !isLoading && (
                <div className="text-center text-muted mt-12">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    className="w-16 h-16 mx-auto mb-4 opacity-30"
                  >
                    <path d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                  <p className="text-sm">搜尋股票代號或名稱開始查詢</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* ===== Watchlist Tab ===== */}
        {activeTab === 'watchlist' && (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">自選股清單</h2>
              <div className="flex items-center gap-3">
                {firstWatchlistStock && (
                  <RefreshTimer
                    isMarketOpen={firstWatchlistStock.isMarketOpen}
                    lastUpdated={firstWatchlistStock.updateTime}
                  />
                )}
                {items.length > 0 && (
                  <button
                    onClick={() => setShowClearDialog(true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-red-300 dark:border-red-800 text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    清空全部
                  </button>
                )}
              </div>
            </div>

            {items.length === 0 ? (
              <WatchlistEmpty onGoToSearch={() => setActiveTab('search')} />
            ) : (
              <>
                {watchlistQuery.isLoading && (
                  <div className="w-full rounded-2xl border border-card-border bg-card-bg p-8 text-center">
                    <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
                    <p className="text-sm text-muted">載入自選股資料中...</p>
                  </div>
                )}

                {watchlistQuery.data && !watchlistQuery.isLoading && (
                  <div className="overflow-x-auto -mx-4 px-4">
                    <div className="min-w-[640px]">
                      <WatchlistTable
                        items={items}
                        stockData={watchlistQuery.data}
                        onReorder={reorder}
                        onRemove={handleRemoveItem}
                        alertConfigs={alertConfigs}
                        onSetAlert={setAlert}
                        onClearAlert={removeAlert}
                        hasActiveAlert={hasActiveAlert}
                        flashingCodes={flashingCodes}
                        onDismissFlash={handleDismissFlash}
                      />
                    </div>
                  </div>
                )}

                {watchlistQuery.isError && (
                  <div className="w-full rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-6 text-center">
                    <p className="text-red-600 dark:text-red-400 font-medium">
                      自選股資料載入失敗，請稍後再試
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      <Footer />

      {/* Confirm dialog for clearing all */}
      <ConfirmDialog
        open={showClearDialog}
        title="清空自選股清單"
        message={`確定要清空全部 ${items.length} 支自選股嗎？此操作無法復原。`}
        confirmLabel="清空全部"
        cancelLabel="取消"
        onConfirm={handleClearAll}
        onCancel={() => setShowClearDialog(false)}
      />

      {/* Confirm dialog for removing single item */}
      <ConfirmDialog
        open={removeTarget !== null}
        title="移除自選股"
        message={`確定要移除 ${removeTarget ?? ''} ${watchlistQuery.data?.find((s) => s.code === removeTarget)?.name ?? ''} 嗎？`}
        confirmLabel="移除"
        cancelLabel="取消"
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />

      {/* Toast */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        onClose={() => setToast({ visible: false, message: '' })}
      />

      {/* Alert Toasts */}
      <AlertToastContainer
        toasts={alertToasts}
        onDismiss={handleDismissAlertToast}
        onClickToast={handleClickAlertToast}
      />
    </div>
  );
}
