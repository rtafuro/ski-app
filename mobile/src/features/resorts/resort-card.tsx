import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { countryFlag, formatDistance, formatPlace } from './resort-utils';
import type { Resort } from './types';

/** Altezza fissa: la mappa la usa per lasciare spazio quando inquadra il comprensorio. */
export const RESORT_CARD_HEIGHT = 148;

/** Colori delle piste secondo la scala italiana. */
const PISTE = { easy: '#2F80ED', intermediate: '#E5484D', advanced: '#0B0B0B' } as const;

type ResortCardProps = {
  resort: Resort;
  distanceKm: number | null;
  onClose: () => void;
};

/** Scheda in basso con le informazioni del comprensorio scelto. */
export function ResortCard({ resort, distanceKm, onClose }: ResortCardProps) {
  const insets = useSafeAreaInsets();
  const place = [countryFlag(resort.country), formatPlace(resort)].filter(Boolean).join(' ');
  const subtitle = distanceKm != null ? `${place} · ${formatDistance(distanceKm)} da te` : place;
  const hasElevation = resort.minElevation != null && resort.maxElevation != null;

  return (
    <View style={[styles.card, { bottom: insets.bottom + 12 }]}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text style={styles.name} numberOfLines={1}>{resort.name}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        </View>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Chiudi">
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>

      <Text style={styles.stats}>
        {hasElevation && `${resort.minElevation} – ${resort.maxElevation} m`}
        {hasElevation && resort.lifts > 0 && '   ·   '}
        {resort.lifts > 0 && `${resort.lifts} impianti`}
      </Text>

      <View style={styles.runs}>
        <RunsBadge color={PISTE.easy} km={resort.runsKm.easy} />
        <RunsBadge color={PISTE.intermediate} km={resort.runsKm.intermediate} />
        <RunsBadge color={PISTE.advanced} km={resort.runsKm.advanced} />
      </View>
    </View>
  );
}

function RunsBadge({ color, km }: { color: string; km: number }) {
  return (
    <View style={styles.badge}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text style={styles.badgeText}>{km > 0 ? `${km.toString().replace('.', ',')} km` : '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 12,
    right: 12,
    height: RESORT_CARD_HEIGHT,
    padding: 16,
    gap: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(7, 19, 31, 0.94)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  titles: { flex: 1 },
  name: { color: colors.snow, fontSize: 20, fontWeight: '700' },
  subtitle: { color: colors.snowMuted, fontSize: 14, marginTop: 2 },
  close: { color: colors.snowMuted, fontSize: 18 },
  stats: { color: colors.snow, fontSize: 14 },
  runs: { flexDirection: 'row', gap: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)' },
  badgeText: { color: colors.snow, fontSize: 14 },
});
