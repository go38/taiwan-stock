'use client';

import { useState, useEffect } from 'react';

const DISMISSED_KEY = 'notification-banner-dismissed';

export default function NotificationBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof Notification === 'undefined') return;
    if (Notification.permission !== 'default') return;
    if (localStorage.getItem(DISMISSED_KEY) === 'true') return;
    setVisible(true);
  }, []);

  if (!visible) return null;

  const handleEnable = async () => {
    const permission = await Notification.requestPermission();
    if (permission === 'granted' || permission === 'denied') {
      setVisible(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem(DISMISSED_KEY, 'true');
    setVisible(false);
  };

  return (
    <div className="banner-enter fixed top-0 left-0 right-0 z-[120] bg-blue-600 text-white px-4 py-2.5 flex items-center justify-center gap-3 text-sm">
      <span>開啟瀏覽器通知，即時接收價格提醒</span>
      <button
        onClick={handleEnable}
        className="px-3 py-1 rounded-md bg-white text-blue-600 font-medium text-xs hover:bg-blue-50 transition-colors"
      >
        開啟通知
      </button>
      <button
        onClick={handleDismiss}
        className="px-3 py-1 rounded-md border border-white/40 font-medium text-xs hover:bg-white/10 transition-colors"
      >
        暫時不要
      </button>
    </div>
  );
}
