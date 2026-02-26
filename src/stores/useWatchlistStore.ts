import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WatchlistItem } from '@/lib/types';

const MAX_ITEMS = 50;

interface WatchlistState {
  items: WatchlistItem[];
  addItem: (item: WatchlistItem) => boolean;
  removeItem: (code: string) => void;
  clearAll: () => void;
  reorder: (items: WatchlistItem[]) => void;
  hasItem: (code: string) => boolean;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const state = get();
        if (state.items.length >= MAX_ITEMS) return false;
        if (state.items.some((i) => i.code === item.code)) return false;
        set({ items: [...state.items, item] });
        return true;
      },
      removeItem: (code) => {
        set({ items: get().items.filter((i) => i.code !== code) });
      },
      clearAll: () => {
        set({ items: [] });
      },
      reorder: (items) => {
        set({ items });
      },
      hasItem: (code) => {
        return get().items.some((i) => i.code === code);
      },
    }),
    {
      name: 'watchlist-storage',
    }
  )
);
