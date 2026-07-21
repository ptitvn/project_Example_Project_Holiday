import { useState, useEffect } from "react";

interface RealTimeClockProps {
  includeYear?: boolean;
  includeTime?: boolean;
}

/**
 * RealTimeClock component displays the current date and time in Vietnamese format.
 * It updates every second to provide real-time information.
 */
export default function RealTimeClock({ 
  includeYear = true, 
  includeTime = true 
}: RealTimeClockProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const weekdays = [
    "Chủ Nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ];
  
  const weekday = weekdays[now.getDay()];
  const day = now.getDate();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  
  // Format time as HH:mm:ss
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const timeStr = `${hours}:${minutes}:${seconds}`;

  let result = `${weekday}, ${day} Th${month}`;
  if (includeYear) result += ` ${year}`;
  if (includeTime) result += ` • ${timeStr}`;

  return <>{result}</>;
}
