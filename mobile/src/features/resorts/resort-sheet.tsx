import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDistance } from '@/constants/geo';
import { colors } from '@/constants/theme';
import { countryFlag, formatPlace } from './resort-utils';
import type { Resort } from './types';

/** Altezza del pannello rispetto allo schermo. */
export const RESORT_SHEET_RATIO = 0.5;
/** Trascinando oltre questa frazione dell'altezza (o abbastanza veloce) il pannello si chiude. */
const CLOSE_FRACTION = 1 / 3;
const CLOSE_VELOCITY = 800;

/** Colori delle piste secondo la scala italiana. */
const PISTE = [
  { key: 'easy', label: 'Facili', color: '#2F80ED' },
  { key: 'intermediate', label: 'Intermedie', color: '#E5484D' },
  { key: 'advanced', label: 'Difficili', color: '#0B0B0B' },
] as const;

type ResortSheetProps = {
  /* null = pannello chiuso. */
  resort: Resort | null;
  distanceKm: number | null;
  /* Spazio in basso coperto da altri elementi (es. tab bar): il contenuto scorre fin sopra. */
  bottomInset?: number;
  onClose: () => void;
};

/** Pannello che sale dal basso fino a metà schermo con le informazioni del comprensorio. */
export function ResortSheet({ resort, distanceKm, bottomInset, onClose }: ResortSheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const sheetHeight = Math.round(windowHeight * RESORT_SHEET_RATIO);
  const translateY = useRef(new Animated.Value(sheetHeight)).current;
  /* Comprensorio mostrato: resta durante l'animazione di chiusura. */
  const [shown, setShown] = useState<Resort | null>(resort);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (resort) {
      setShown(resort);
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 4 }).start();
    } else {
      Animated.timing(translateY, { toValue: sheetHeight, duration: 220, useNativeDriver: true }).start(() =>
        setShown(null),
      );
    }
  }, [resort, sheetHeight]);

  // Trascinamento verso il basso dalla maniglia/intestazione.
  const drag = usePanGesture({
    activeOffsetY: 6,
    failOffsetX: [-20, 20],
    runOnJS: true,
    disableReanimated: true,
    onUpdate: (event) => translateY.setValue(Math.max(0, event.translationY)),
    onDeactivate: (event) => {
      if (event.translationY > sheetHeight * CLOSE_FRACTION || event.velocityY > CLOSE_VELOCITY) {
        onCloseRef.current(); // il genitore azzera `resort` → l'effetto completa la chiusura
      } else {
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 4 }).start();
      }
    },
  });

  if (!shown) return null;

  const place = [countryFlag(shown.country), formatPlace(shown)].filter(Boolean).join(' ');
  const subtitle = distanceKm != null ? `${place} · ${formatDistance(distanceKm)} da te` : place;
  const hasElevation = shown.minElevation != null && shown.maxElevation != null;
  const totalKm = shown.runsKm.easy + shown.runsKm.intermediate + shown.runsKm.advanced;

  return (
    <Animated.View style={[styles.sheet, { height: sheetHeight, transform: [{ translateY }] }]}>
      <GestureDetector gesture={drag}>
        <View style={styles.top}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.titles}>
              <Text style={styles.name} numberOfLines={2}>{shown.name}</Text>
              <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Chiudi"
              style={styles.close}
            >
              <Ionicons name="close" size={20} color={colors.snow} />
            </Pressable>
          </View>
        </View>
      </GestureDetector>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: (bottomInset ?? insets.bottom) + 24 }]}>
        <View style={styles.stats}>
          <Stat
            icon="trending-up"
            label="Quote"
            value={hasElevation ? `${shown.minElevation}–${shown.maxElevation} m` : '—'}
          />
          <Stat
            icon="swap-vertical"
            label="Dislivello"
            value={hasElevation ? `${shown.maxElevation! - shown.minElevation!} m` : '—'}
          />
          <Stat icon="git-network-outline" label="Impianti" value={shown.lifts > 0 ? String(shown.lifts) : '—'} />
        </View>

        <View style={styles.block}>
          <View style={styles.blockHeader}>
            <Text style={styles.blockTitle}>Piste</Text>
            <Text style={styles.blockValue}>{totalKm > 0 ? `${formatKm(totalKm)} km` : '—'}</Text>
          </View>
          {totalKm > 0 && (
            <View style={styles.bar}>
              {PISTE.map((p) =>
                shown.runsKm[p.key] > 0 ? (
                  <View key={p.key} style={{ flex: shown.runsKm[p.key], backgroundColor: p.color }} />
                ) : null,
              )}
            </View>
          )}
          {PISTE.map((p) => (
            <View key={p.key} style={styles.legendRow}>
              <View style={[styles.swatch, { backgroundColor: p.color }]} />
              <Text style={styles.legendLabel}>{p.label}</Text>
              <Text style={styles.legendValue}>
                {shown.runsKm[p.key] > 0 ? `${formatKm(shown.runsKm[p.key])} km` : '—'}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );
}

function Stat({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={18} color={colors.accent} />
      <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** "12,5" */
function formatKm(km: number): string {
  return (Math.round(km * 10) / 10).toString().replace('.', ',');
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: 'rgba(7, 19, 31, 0.97)',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.glassBorder,
  },
  top: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.glassBorder,
    marginBottom: 12,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  titles: { flex: 1 },
  name: { color: colors.snow, fontSize: 22, fontWeight: '700' },
  subtitle: { color: colors.snowMuted, fontSize: 14, marginTop: 2 },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glass,
  },
  content: { paddingHorizontal: 20, gap: 20 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: {
    flex: 1,
    gap: 4,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.glass,
  },
  statValue: { color: colors.snow, fontSize: 15, fontWeight: '700' },
  statLabel: { color: colors.snowMuted, fontSize: 12 },
  block: { gap: 10 },
  blockHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  blockTitle: { color: colors.snowMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  blockValue: { color: colors.snow, fontSize: 15, fontWeight: '700' },
  bar: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: 2 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  swatch: { width: 12, height: 12, borderRadius: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)' },
  legendLabel: { flex: 1, color: colors.snow, fontSize: 15 },
  legendValue: { color: colors.snow, fontSize: 15, fontWeight: '600' },
});
