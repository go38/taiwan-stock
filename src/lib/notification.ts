import { AlertNotification } from '@/lib/types';

export function formatAlertMessage(notification: AlertNotification): string {
  const icon = notification.type === 'upper' ? '🔴' : '🟢';
  const action = notification.type === 'upper' ? '突破目標價' : '跌破目標價';
  const sign = notification.changePercent >= 0 ? '+' : '';
  const target = `$${notification.targetPrice.toLocaleString('zh-TW')}`;
  const current = `$${notification.currentPrice.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const percent = `${sign}${notification.changePercent.toFixed(2)}%`;

  return `${icon} ${notification.code} ${notification.name} ${action} ${target}　現價 ${current}（${percent}）`;
}

export function sendSystemNotification(
  notification: AlertNotification,
  onClickNavigate?: () => void
): void {
  if (typeof window === 'undefined') return;
  if (typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;

  const message = formatAlertMessage(notification);
  const action = notification.type === 'upper' ? '突破目標價' : '跌破目標價';

  const n = new Notification(`${notification.code} ${notification.name} ${action}`, {
    body: message,
    icon: '/favicon.ico',
    tag: `alert-${notification.code}-${notification.type}`,
  });

  if (onClickNavigate) {
    n.onclick = () => {
      window.focus();
      onClickNavigate();
      n.close();
    };
  }
}
