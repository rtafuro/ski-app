import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';
import { LocationDeniedBanner } from '@/features/map/location-denied-banner';
import { SkiMap } from '@/features/map/ski-map';
import type { SkiMapRef } from '@/features/map/types';
import { useLocation } from '@/features/map/use-location';
import { RESORT_CARD_HEIGHT, ResortCard } from '@/features/resorts/resort-card';
import { ResortSearchBar } from '@/features/resorts/resort-search-bar';
import { distanceKm } from '@/features/resorts/resort-utils';
import type { Resort } from '@/features/resorts/types';

export default function HomeScreen() {
  const { status, location } = useLocation();
  const mapRef = useRef<SkiMapRef>(null);
  const [selected, setSelected] = useState<Resort | null>(null);

  const here: [number, number] | null = location ? [location.longitude, location.latitude] : null;

  /** Dalla ricerca o dal tocco su un fiocco: apre la scheda e vola sul comprensorio. */
  function selectResort(resort: Resort) {
    setSelected(resort);
    mapRef.current?.flyToResort(resort);
  }

  return (
    <View style={styles.root}>
      <SkiMap
        ref={mapRef}
        location={location}
        onResortPress={selectResort}
        bottomInset={selected ? RESORT_CARD_HEIGHT + 12 : 0}
      />
      <ResortSearchBar here={here} onSelect={selectResort} />
      {status === 'denied' && <LocationDeniedBanner />}
      {selected && (
        <ResortCard
          resort={selected}
          distanceKm={here ? distanceKm(here, selected.center) : null}
          onClose={() => setSelected(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
});
