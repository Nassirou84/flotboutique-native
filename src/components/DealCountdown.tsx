import { useEffect, useState } from 'react';
import { Text, type TextStyle, type StyleProp } from 'react-native';

import { timeLeft } from '@/utils/deal';

const TICK_MS = 30_000;

/** "Se termine dans 2 j 5 h" until the deal ends; nothing once it has ended. */
export function DealCountdown({ endsAt, style }: { endsAt?: string | null; style?: StyleProp<TextStyle> }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const left = timeLeft(endsAt, now);
  if (!left) return null;
  const text = left.days > 0 ? `Se termine dans ${left.days} j ${left.hours} h` : `Se termine dans ${left.hours} h ${left.minutes} min`;
  return <Text style={style}>{text}</Text>;
}
