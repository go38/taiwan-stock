export function isTradingHours(): boolean {
  const now = new Date();
  const taiwanTime = new Date(
    now.toLocaleString('en-US', { timeZone: 'Asia/Taipei' })
  );
  const day = taiwanTime.getDay();
  const hours = taiwanTime.getHours();
  const minutes = taiwanTime.getMinutes();
  const timeInMinutes = hours * 60 + minutes;

  // Monday(1) to Friday(5), 9:00 to 13:30
  const isWeekday = day >= 1 && day <= 5;
  const isInHours = timeInMinutes >= 540 && timeInMinutes <= 810; // 9*60=540, 13*60+30=810

  return isWeekday && isInHours;
}
