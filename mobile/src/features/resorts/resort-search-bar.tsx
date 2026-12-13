import { type ComponentRef, useRef, useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { formatDistance } from '@/constants/geo';
import { countryFlag, formatPlace } from './resort-utils';
import type { Resort } from './types';
import { useResortSearch } from './use-resort-search';

type ResortSearchBarProps = {
  /* Posizione dell'utente [lng, lat], per "Vicino a te" e le distanze. */
  here: [number, number] | null;
  onSelect: (resort: Resort) => void;
};

/** Barra in alto sulla mappa con la lista dei comprensori. */
export function ResortSearchBar({ here, onSelect }: ResortSearchBarProps) {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const results = useResortSearch(query, here);

  function close() {
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
    Keyboard.dismiss();
  }

  function select(resort: Resort) {
    close();
    onSelect(resort);
  }

  const emptyText = query.trim()
    ? 'Nessun comprensorio trovato.'
    : 'Scrivi il nome di un comprensorio, una provincia o una nazione.';

  return (
    <View style={[styles.root, { top: insets.top + 12 }]}>
      <View style={styles.bar}>
        <SearchIcon />
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setOpen(true)}
          placeholder="Cerca un comprensorio"
          placeholderTextColor={colors.snowMuted}
          style={styles.input}
          returnKeyType="search"
          autoCorrect={false}
          onSubmitEditing={() => results[0] && select(results[0].resort)}
        />
        {open && (
          <Pressable onPress={close} hitSlop={8} accessibilityRole="button">
            <Text style={styles.cancel}>Annulla</Text>
          </Pressable>
        )}
      </View>

      {open && (
        <View style={styles.panel}>
          {!query.trim() && results.length > 0 && <Text style={styles.header}>Vicino a te</Text>}
          <FlatList
            data={results}
            keyExtractor={(item) => item.resort.id}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={styles.empty}>{emptyText}</Text>}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => select(item.resort)}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <Text style={styles.flag}>{countryFlag(item.resort.country)}</Text>
                <View style={styles.rowText}>
                  <Text style={styles.name} numberOfLines={1}>{item.resort.name}</Text>
                  <Text style={styles.place} numberOfLines={1}>{formatPlace(item.resort)}</Text>
                </View>
                {item.distanceKm != null && (
                  <Text style={styles.distance}>{formatDistance(item.distanceKm)}</Text>
                )}
              </Pressable>
            )}
          />
        </View>
      )}
    </View>
  );
}

/** Lente disegnata con due View (niente librerie di icone per ora). */
function SearchIcon() {
  return (
    <View style={styles.icon}>
      <View style={styles.iconLens} />
      <View style={styles.iconHandle} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 16, right: 16 },
  bar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(7, 19, 31, 0.88)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  input: { flex: 1, color: colors.snow, fontSize: 16, paddingVertical: 0 },
  cancel: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  panel: {
    marginTop: 8,
    maxHeight: 360,
    borderRadius: 16,
    backgroundColor: 'rgba(7, 19, 31, 0.94)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    overflow: 'hidden',
  },
  header: {
    color: colors.snowMuted,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingTop: 12,
    textTransform: 'uppercase',
  },
  empty: { color: colors.snowMuted, fontSize: 14, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  rowPressed: { backgroundColor: colors.glass },
  flag: { fontSize: 20, width: 26 },
  rowText: { flex: 1 },
  name: { color: colors.snow, fontSize: 16, fontWeight: '600' },
  place: { color: colors.snowMuted, fontSize: 13, marginTop: 2 },
  distance: { color: colors.snowMuted, fontSize: 13 },
  icon: { width: 18, height: 18 },
  iconLens: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.snowMuted,
  },
  iconHandle: {
    position: 'absolute',
    bottom: 1,
    right: 0,
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.snowMuted,
    transform: [{ rotate: '45deg' }],
  },
});
