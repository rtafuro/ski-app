import { Ionicons } from '@expo/vector-icons';
import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Camera, type CameraRef, Map, UserLocation } from '@maplibre/maplibre-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { MapInfo } from './constants';
import { FriendMarkers } from './friend-markers';
import { LocateButton } from './locate-button';
import { MapModeButton } from './map-mode-button';
import { ResortLayer } from './resort-layer';
import type { MapMode, SkiMapProps } from './types';
import { useMapStyle } from './use-map-style';
import type { Resort } from '@/features/resorts/types';

/** Mappa delle piste con la posizione dell'utente e vista 2D/3D. */
export function SkiMap({
  location,
  ref,
  onResortPress,
  bottomInset,
  expanded,
  onToggleExpanded,
  friends,
  onFriendPress,
}: SkiMapProps) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraRef>(null);
  const [mode, setMode] = useState<MapMode>('2d');
  const [following, setFollowing] = useState(true);
  const hasLocation = location !== null;
  const mapStyle = useMapStyle();
  const mapReady = mapStyle !== null;

  // Al primo fix GPS (o quando la mappa compare, se il GPS era già pronto) avvicina la mappa all'utente.
  useEffect(() => {
    if (hasLocation && mapReady) cameraRef.current?.zoomTo(MapInfo.mapUserZoom, { duration: 800 });
  }, [hasLocation, mapReady]);

  function onLocate() {
    setFollowing(true);
    cameraRef.current?.zoomTo(MapInfo.mapUserZoom, { duration: 800 });
  }

  /** Inquadra tutto il comprensorio; in 3D lo orienta come suggerito dai dati. */
  function flyToResort(resort: Resort, coveredBottom = 0) {
    setFollowing(false);
    cameraRef.current?.fitBounds(resort.bounds, {
      // A schermo intero lascia spazio alla barra di ricerca; in basso a ciò che copre la mappa.
      padding: expanded
        ? { top: insets.top + 80, right: 80, bottom: coveredBottom + 32, left: 40 }
        : { top: 56, right: 72, bottom: coveredBottom + 24, left: 24 },
      bearing: mode === '3d' ? resort.bearing : 0,
      pitch: mode === '3d' ? MapInfo.pitch3D : 0,
      duration: 1500,
    });
  }

  /** Centra un punto qualsiasi, es. la posizione di un amico. */
  function flyTo(center: [number, number]) {
    setFollowing(false);
    cameraRef.current?.easeTo({ center, zoom: MapInfo.mapUserZoom, duration: 1000 });
  }

  useImperativeHandle(ref, () => ({ flyToResort, flyTo }));

  /** Avvicina la mappa finché il gruppo di fiocchi non si divide. */
  function zoomToCluster(center: [number, number], zoom: number) {
    setFollowing(false);
    cameraRef.current?.easeTo({ center, zoom, duration: 600 });
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* La mappa compare solo con lo stile già pulito, per evitare uno sfarfallio. */}
      {mapStyle && (
        <Map
          style={StyleSheet.absoluteFill}
          mapStyle={mapStyle}
          logo={false}
          compass
          // TextureView: su Android rispetta gli angoli arrotondati del riquadro.
          androidView="texture"
          // Nella pagina, un tocco su un punto vuoto apre la mappa a schermo intero.
          onPress={expanded ? undefined : onToggleExpanded}
        >
          <Camera
            ref={cameraRef}
            initialViewState={{ center: MapInfo.mapDefaultOrigin, zoom: MapInfo.mapDefaultZoom }}
            // Segue l'utente finché non trascina la mappa (MapLibre lo disattiva e lo notifica).
            trackUserLocation={following && hasLocation ? 'default' : undefined}
            onTrackUserLocationChange={(e) => setFollowing(e.nativeEvent.trackUserLocation !== null)}
            pitch={mode === '3d' ? MapInfo.pitch3D : 0}
            duration={800}
          />
          <ResortLayer onResortPress={onResortPress} onClusterPress={zoomToCluster} />
          <FriendMarkers friends={friends} onPress={onFriendPress} />
          <UserLocation accuracy animated />
        </Map>
      )}

      <Pressable
        onPress={onToggleExpanded}
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Riduci la mappa' : 'Mappa a schermo intero'}
        style={[styles.expand, { top: expanded ? insets.top + 72 : 12 }]}
      >
        <Ionicons name={expanded ? 'contract' : 'expand'} size={20} color={colors.snow} />
      </Pressable>

      <View
        style={[
          styles.controls,
          // Sopra ciò che copre la mappa in basso (es. il pannello del comprensorio).
          { bottom: bottomInset > 0 ? bottomInset + 12 : expanded ? insets.bottom + 24 : 12 },
        ]}
      >
        <MapModeButton mode={mode} onPress={() => setMode((m) => (m === '2d' ? '3d' : '2d'))} />
        <LocateButton following={following} onPress={onLocate} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  controls: { position: 'absolute', right: 12, gap: 12 },
  expand: {
    position: 'absolute',
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(7, 19, 31, 0.8)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
});
