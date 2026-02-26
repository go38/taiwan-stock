'use client';

import ThemeToggle from './ThemeToggle';

type Tab = 'search' | 'watchlist';

interface HeaderProps {
  activeTab?: Tab;
  onTabChange?: (tab: Tab) => void;
  watchlistCount?: number;
}

export default function Header({ activeTab = 'search', onTabChange, watchlistCount = 0 }: HeaderProps) {
  return (
    <header className="w-full border-b border-card-border bg-card-bg/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6 text-red-500"
          >
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
            <polyline points="16 7 22 7 22 13" />
          </svg>
          <h1 className="text-lg font-bold tracking-tight">台股即時查詢</h1>
        </div>
        <div className="flex items-center gap-2">
          {onTabChange && (
            <nav className="flex rounded-lg border border-card-border overflow-hidden mr-2">
              <button
                onClick={() => onTabChange('search')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'search'
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-card-border/30'
                }`}
              >
                股價查詢
              </button>
              <button
                onClick={() => onTabChange('watchlist')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors flex items-center gap-1 ${
                  activeTab === 'watchlist'
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-card-border/30'
                }`}
              >
                自選股清單
                {watchlistCount > 0 && (
                  <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                    activeTab === 'watchlist'
                      ? 'bg-white/20 text-white'
                      : 'bg-blue-500/15 text-blue-500'
                  }`}>
                    {watchlistCount}
                  </span>
                )}
              </button>
            </nav>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
