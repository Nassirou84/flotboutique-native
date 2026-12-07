import { Fragment, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { dealClock } from '@/utils/deal';

const TICK_MS = 1_000;
const pad = (n: number) => String(n).padStart(2, '0');
const URGENT = '#FBBF24';

/**
 * Full ticking countdown for a deal — days (past the first), hours, minutes and seconds, with a fuse bar
 * burning down from its start to its end, like the storefront's deal banner. Amber once in its last 24 hours.
 * Nothing once the deal has ended.
 */
export function DealClock({ startsAt, endsAt }: { startsAt: string; endsAt: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const clock = dealClock(startsAt, endsAt, now);
  if (clock.ended) return null;

  const segments = [
    ...(clock.days > 0 ? [{ value: clock.days, label: 'jours' }] : []),
    { value: clock.hours, label: 'h' },
    { value: clock.minutes, label: 'min' },
    { value: clock.seconds, label: 's' },
  ];
  const accent = clock.lastHours ? URGENT : '#fff';

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, clock.lastHours && { color: accent }]}>
        {clock.lastHours ? 'Dernières heures' : 'Se termine dans'}
      </Text>
      <View style={styles.row}>
        {segments.map((segment, index) => (
          <Fragment key={segment.label}>
            {index > 0 ? <Text style={styles.sep}>:</Text> : null}
            <View style={styles.group}>
              <View style={[styles.chip, clock.lastHours && styles.chipUrgent]}>
                <Text style={[styles.digit, clock.lastHours && { color: accent }]}>{pad(segment.value)}</Text>
              </View>
              <Text style={styles.unit}>{segment.label}</Text>
            </View>
          </Fragment>
        ))}
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clock.left * 100}%`, backgroundColor: accent }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.75)' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  group: { alignItems: 'center', gap: 4 },
  chip: {
    minWidth: 38,
    height: 36,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  chipUrgent: { backgroundColor: 'rgba(251,191,36,0.16)', borderColor: 'rgba(251,191,36,0.4)' },
  digit: { fontSize: 16, fontWeight: '800', color: '#fff', fontVariant: ['tabular-nums'] },
  unit: { fontSize: 10, color: 'rgba(255,255,255,0.75)' },
  sep: { fontSize: 16, fontWeight: '800', color: 'rgba(255,255,255,0.45)', marginTop: 7 },
  track: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});
