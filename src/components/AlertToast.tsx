'use client';

import { useEffect, useRef } from 'react';
import { AlertNotification } from '@/lib/types';
import { formatAlertMessage } from '@/lib/notification';

export interface AlertToastItem {
  id: string;
  notification: AlertNotification;
}

interface AlertToastContainerProps {
  toasts: AlertToastItem[];
  onDismiss: (id: string) => void;
  onClickToast?: (notification: AlertNotification) => void;
}

function SingleToast({
  item,
  onDismiss,
  onClick,
}: {
  item: AlertToastItem;
  onDismiss: (id: string) => void;
  onClick?: (notification: AlertNotification) => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onDismiss(item.id);
    }, 8000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [item.id, onDismiss]);

  const borderColor =
    item.notification.type === 'upper' ? 'border-red-500' : 'border-green-500';

  return (
    <div
      className={`alert-toast-enter flex items-start gap-2 p-3 pr-2 rounded-lg border border-card-border border-l-4 ${borderColor} bg-card-bg shadow-lg max-w-sm cursor-pointer`}
      onClick={() => onClick?.(item.notification)}
    >
      <div className="flex-1 text-sm leading-relaxed break-all">
        {formatAlertMessage(item.notification)}
      </div>
      <button
        className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-muted hover:text-foreground transition-colors"
        onClick={(e) => {
          e.stopPropagation();
          onDismiss(item.id);
        }}
        aria-label="關閉通知"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
          <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
        </svg>
      </button>
    </div>
  );
}

export default function AlertToastContainer({
  toasts,
  onDismiss,
  onClickToast,
}: AlertToastContainerProps) {
  // Show only last 5
  const visibleToasts = toasts.slice(-5);

  if (visibleToasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[110] flex flex-col gap-2">
      {visibleToasts.map((item) => (
        <SingleToast
          key={item.id}
          item={item}
          onDismiss={onDismiss}
          onClick={onClickToast}
        />
      ))}
    </div>
  );
}
