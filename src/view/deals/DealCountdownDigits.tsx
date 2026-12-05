import { Fragment, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { timeLeft } from '@/utils/deal';

const TICK_MS = 30_000;
const pad = (n: number) => String(n).padStart(2, '0');

/** Ticking "days / hours / min" digit chips for a deal's countdown. Nothing once it has ended. */
export function DealCountdownDigits({ endsAt }: { endsAt?: string | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const left = timeLeft(endsAt, now);
  if (!left) return null;

  const units =
    left.days > 0
      ? [
          { value: left.days, label: 'jours' },
          { value: left.hours, label: 'heures' },
          { value: left.minutes, label: 'min' },
        ]
      : [
          { value: left.hours, label: 'heures' },
          { value: left.minutes, label: 'min' },
        ];

  return (
    <View style={styles.row}>
      {units.map((unit, index) => (
        <Fragment key={unit.label}>
          {index > 0 ? <Text style={styles.sep}>:</Text> : null}
          <View style={styles.group}>
            <View style={styles.chip}>
              <Text style={styles.digit}>{pad(unit.value)}</Text>
            </View>
            <Text style={styles.label}>{unit.label}</Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  group: { alignItems: 'center', gap: 4 },
  chip: {
    minWidth: 42,
    height: 38,
    paddingHorizontal: 6,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  digit: { fontSize: 17, fontWeight: '800', color: '#fff', fontVariant: ['tabular-nums'] },
  label: { fontSize: 10, color: 'rgba(255,255,255,0.75)' },
  sep: { fontSize: 17, fontWeight: '800', color: 'rgba(255,255,255,0.45)', marginTop: 8 },
});
