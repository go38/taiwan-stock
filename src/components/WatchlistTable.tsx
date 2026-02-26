'use client';

import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StockData, AlertCondition } from '@/lib/types';
import { WatchlistItem } from '@/lib/types';
import StockCard from './StockCard';
import AlertBellButton from './AlertBellButton';
import AlertSettingPanel from './AlertSettingPanel';

const GRID_COLS = 'grid-cols-[32px_72px_1fr_90px_90px_80px_80px_36px_40px]';
const GRID_COLS_SM = 'sm:grid-cols-[32px_72px_1fr_100px_100px_90px_100px_36px_40px]';

interface WatchlistTableProps {
  items: WatchlistItem[];
  stockData: StockData[];
  onReorder: (items: WatchlistItem[]) => void;
  onRemove: (code: string) => void;
  alertConfigs: Record<string, AlertCondition>;
  onSetAlert: (code: string, condition: AlertCondition) => void;
  onClearAlert: (code: string) => void;
  hasActiveAlert: (code: string) => boolean;
  flashingCodes: Set<string>;
  onDismissFlash: (code: string) => void;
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

function getChangeSymbol(change: number): string {
  if (change > 0) return '+';
  return '';
}

// --- Sortable Row ---
function SortableRow({
  item,
  stock,
  isExpanded,
  onToggleExpand,
  onRemove,
  alertConfig,
  hasActiveAlert,
  onToggleAlertSetting,
  isAlertSettingOpen,
  onSetAlert,
  onClearAlert,
  isFlashing,
  onDismissFlash,
}: {
  item: WatchlistItem;
  stock: StockData | undefined;
  isExpanded: boolean;
  onToggleExpand: (code: string) => void;
  onRemove: (code: string) => void;
  alertConfig: AlertCondition | undefined;
  hasActiveAlert: boolean;
  onToggleAlertSetting: (code: string) => void;
  isAlertSettingOpen: boolean;
  onSetAlert: (code: string, condition: AlertCondition) => void;
  onClearAlert: (code: string) => void;
  isFlashing: boolean;
  onDismissFlash: (code: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.code });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const changeColor = stock ? getChangeColor(stock.change) : '';
  const changeSymbol = stock ? getChangeSymbol(stock.change) : '';

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => {
        if (isFlashing) onDismissFlash(item.code);
      }}
    >
      <div
        className={`grid ${GRID_COLS} ${GRID_COLS_SM} items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2.5 border-b border-card-border hover:bg-card-border/20 transition-colors cursor-pointer ${
          isExpanded ? 'bg-card-border/10' : ''
        } ${isFlashing ? 'alert-flash' : ''}`}
        onClick={() => onToggleExpand(item.code)}
      >
        {/* Drag handle */}
        <button
          className="flex items-center justify-center w-6 h-6 text-muted hover:text-foreground cursor-grab active:cursor-grabbing touch-none"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          aria-label="拖曳排序"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 5A.75.75 0 012.75 9h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 9.75zm0 5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
          </svg>
        </button>

        {/* Code */}
        <span className="font-mono font-semibold text-sm truncate">{item.code}</span>

        {/* Name */}
        <span className="text-sm truncate">{stock?.name ?? '---'}</span>

        {/* Price */}
        <span className={`text-sm font-semibold tabular-nums text-right ${changeColor}`}>
          {stock ? formatNumber(stock.price) : '---'}
        </span>

        {/* Change percent */}
        <span className={`text-sm font-semibold tabular-nums text-right ${changeColor}`}>
          {stock ? `${changeSymbol}${stock.changePercent.toFixed(2)}%` : '---'}
        </span>

        {/* Change */}
        <span className={`text-sm tabular-nums text-right ${changeColor}`}>
          {stock ? `${changeSymbol}${formatNumber(stock.change)}` : '---'}
        </span>

        {/* Volume */}
        <span className="text-sm tabular-nums text-right text-muted">
          {stock ? formatVolume(stock.volume) : '---'}
        </span>

        {/* Alert bell */}
        <AlertBellButton
          hasActiveAlert={hasActiveAlert}
          onClick={() => onToggleAlertSetting(item.code)}
        />

        {/* Remove button */}
        <button
          className="flex items-center justify-center w-6 h-6 text-muted hover:text-red-500 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.code);
          }}
          aria-label={`移除 ${item.code}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>

      {/* Alert setting panel */}
      {isAlertSettingOpen && stock && (
        <AlertSettingPanel
          code={item.code}
          name={stock.name}
          currentPrice={stock.price}
          alertConfig={alertConfig}
          onSave={onSetAlert}
          onClear={onClearAlert}
        />
      )}

      {/* Expanded detail */}
      {isExpanded && stock && (
        <div className="px-3 py-4 border-b border-card-border bg-card-border/5">
          <StockCard data={stock} />
        </div>
      )}
    </div>
  );
}

// --- Overlay Row for drag preview ---
function OverlayRow({ stock, item }: { stock: StockData | undefined; item: WatchlistItem }) {
  const changeColor = stock ? getChangeColor(stock.change) : '';
  const changeSymbol = stock ? getChangeSymbol(stock.change) : '';

  return (
    <div className={`grid ${GRID_COLS} ${GRID_COLS_SM} items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2.5 bg-card-bg border border-card-border rounded-lg shadow-lg drag-overlay`}>
      <div className="flex items-center justify-center w-6 h-6 text-muted">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
          <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 5A.75.75 0 012.75 9h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 9.75zm0 5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
        </svg>
      </div>
      <span className="font-mono font-semibold text-sm truncate">{item.code}</span>
      <span className="text-sm truncate">{stock?.name ?? '---'}</span>
      <span className={`text-sm font-semibold tabular-nums text-right ${changeColor}`}>
        {stock ? formatNumber(stock.price) : '---'}
      </span>
      <span className={`text-sm font-semibold tabular-nums text-right ${changeColor}`}>
        {stock ? `${changeSymbol}${stock.changePercent.toFixed(2)}%` : '---'}
      </span>
      <span className={`text-sm tabular-nums text-right ${changeColor}`}>
        {stock ? `${changeSymbol}${formatNumber(stock.change)}` : '---'}
      </span>
      <span className="text-sm tabular-nums text-right text-muted">
        {stock ? formatVolume(stock.volume) : '---'}
      </span>
      <div className="w-8 h-8" />
      <div className="w-6 h-6" />
    </div>
  );
}

export default function WatchlistTable({
  items,
  stockData,
  onReorder,
  onRemove,
  alertConfigs,
  onSetAlert,
  onClearAlert,
  hasActiveAlert,
  flashingCodes,
  onDismissFlash,
}: WatchlistTableProps) {
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [alertSettingCode, setAlertSettingCode] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const stockMap = new Map(stockData.map((s) => [s.code, s]));

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.code === active.id);
    const newIndex = items.findIndex((i) => i.code === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onReorder(arrayMove(items, oldIndex, newIndex));
  }

  function handleToggleExpand(code: string) {
    setExpandedCode((prev) => (prev === code ? null : code));
  }

  function handleToggleAlertSetting(code: string) {
    setAlertSettingCode((prev) => (prev === code ? null : code));
  }

  const activeItem = activeId ? items.find((i) => i.code === activeId) : null;

  return (
    <div className="w-full rounded-2xl border border-card-border bg-card-bg overflow-hidden">
      {/* Header */}
      <div className={`grid ${GRID_COLS} ${GRID_COLS_SM} items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 border-b border-card-border bg-card-border/20 text-xs text-muted font-medium`}>
        <span></span>
        <span>代號</span>
        <span>名稱</span>
        <span className="text-right">現價</span>
        <span className="text-right">漲跌幅</span>
        <span className="text-right">漲跌</span>
        <span className="text-right">成交量</span>
        <span></span>
        <span></span>
      </div>

      {/* Rows */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={items.map((i) => i.code)} strategy={verticalListSortingStrategy}>
          {items.map((item) => (
            <SortableRow
              key={item.code}
              item={item}
              stock={stockMap.get(item.code)}
              isExpanded={expandedCode === item.code}
              onToggleExpand={handleToggleExpand}
              onRemove={onRemove}
              alertConfig={alertConfigs[item.code]}
              hasActiveAlert={hasActiveAlert(item.code)}
              onToggleAlertSetting={handleToggleAlertSetting}
              isAlertSettingOpen={alertSettingCode === item.code}
              onSetAlert={onSetAlert}
              onClearAlert={onClearAlert}
              isFlashing={flashingCodes.has(item.code)}
              onDismissFlash={onDismissFlash}
            />
          ))}
        </SortableContext>
        <DragOverlay>
          {activeItem ? (
            <OverlayRow item={activeItem} stock={stockMap.get(activeItem.code)} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
