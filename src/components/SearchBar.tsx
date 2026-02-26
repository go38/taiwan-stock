'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useStockList } from '@/hooks/useStockList';
import { StockListItem } from '@/lib/types';

interface SearchBarProps {
  onSearch: (code: string) => void;
}

function fuzzyMatch(query: string, item: StockListItem): boolean {
  const q = query.toLowerCase();
  return (
    item.code.toLowerCase().includes(q) ||
    item.name.toLowerCase().includes(q)
  );
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: stockList } = useStockList();

  const suggestions =
    input.trim().length >= 1 && stockList
      ? stockList.filter((item) => fuzzyMatch(input.trim(), item)).slice(0, 10)
      : [];

  const showDropdown = isOpen && suggestions.length > 0;

  const handleSelect = useCallback(
    (code: string) => {
      setInput(code);
      setIsOpen(false);
      setSelectedIndex(-1);
      onSearch(code);
    },
    [onSearch]
  );

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) return;

    if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
      handleSelect(suggestions[selectedIndex].code);
    } else {
      // If input is a pure number, search directly
      // Otherwise check if it matches a stock name and use that code
      const match = stockList?.find(
        (item) =>
          item.code === trimmed || item.name === trimmed
      );
      const code = match ? match.code : trimmed;
      handleSelect(code);
    }
  }, [input, selectedIndex, suggestions, stockList, handleSelect]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!showDropdown) return;
      setSelectedIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!showDropdown) return;
      setSelectedIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const items = listRef.current.children;
      if (items[selectedIndex]) {
        (items[selectedIndex] as HTMLElement).scrollIntoView({
          block: 'nearest',
        });
      }
    }
  }, [selectedIndex]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="w-full max-w-lg mx-auto relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setIsOpen(true);
              setSelectedIndex(-1);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="輸入股票代號或名稱，例如：2330、台積電"
            className="w-full h-11 px-4 rounded-xl border border-input-border bg-input-bg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors"
            autoComplete="off"
            aria-label="搜尋股票"
            aria-expanded={showDropdown}
            aria-haspopup="listbox"
            aria-controls="stock-suggestions"
            role="combobox"
          />
          {/* Search icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <button
          onClick={handleSubmit}
          className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors shrink-0"
          aria-label="查詢"
        >
          查詢
        </button>
      </div>

      {/* Dropdown suggestions */}
      {showDropdown && (
        <ul
          id="stock-suggestions"
          ref={listRef}
          role="listbox"
          className="absolute z-40 w-full mt-1.5 py-1 rounded-xl border border-card-border bg-card-bg shadow-lg max-h-64 overflow-auto"
        >
          {suggestions.map((item, index) => (
            <li
              key={`${item.market}-${item.code}`}
              role="option"
              aria-selected={index === selectedIndex}
              className={`flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors ${
                index === selectedIndex
                  ? 'bg-blue-500/15 text-blue-500'
                  : 'hover:bg-card-border/40'
              }`}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(item.code);
              }}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-semibold">{item.code}</span>
                <span className="text-sm">{item.name}</span>
              </div>
              <span className="text-xs text-muted px-1.5 py-0.5 rounded bg-muted/10">
                {item.market === 'tse' ? '上市' : '上櫃'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
