import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, type CameraRef, Map, UserLocation } from '@maplibre/maplibre-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapInfo } from './constants';
import { LocateButton } from './locate-button';
import { MapModeButton } from './map-mode-button';
import { ResortLayer } from './resort-layer';
import type { MapMode, SkiMapProps } from './types';
import { useMapStyle } from './use-map-style';
import { RESORT_CARD_HEIGHT } from '@/features/resorts/resort-card';
import type { Resort } from '@/features/resorts/types';

/** Mappa delle piste con la posizione dell'utente e vista 2D/3D. */
export function SkiMap({ location, ref, onResortPress, bottomInset }: SkiMapProps) {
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

  /** Inquadra tutto il comprensorio sopra la scheda; in 3D lo orienta come suggerito dai dati. */
  function flyToResort(resort: Resort) {
    setFollowing(false);
    cameraRef.current?.fitBounds(resort.bounds, {
      padding: { top: insets.top + 80, right: 80, bottom: insets.bottom + RESORT_CARD_HEIGHT + 32, left: 40 },
      bearing: mode === '3d' ? resort.bearing : 0,
      pitch: mode === '3d' ? MapInfo.pitch3D : 0,
      duration: 1500,
    });
  }

  useImperativeHandle(ref, () => ({ flyToResort }));

  /** Avvicina la mappa finché il gruppo di fiocchi non si divide. */
  function zoomToCluster(center: [number, number], zoom: number) {
    setFollowing(false);
    cameraRef.current?.easeTo({ center, zoom, duration: 600 });
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* La mappa compare solo con lo stile già pulito, per evitare uno sfarfallio. */}
      {mapStyle && (
        <Map style={StyleSheet.absoluteFill} mapStyle={mapStyle} logo={false} compass>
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
          <UserLocation accuracy animated />
        </Map>
      )}

      <View style={[styles.controls, { bottom: insets.bottom + 24 + bottomInset }]}>
        <MapModeButton mode={mode} onPress={() => setMode((m) => (m === '2d' ? '3d' : '2d'))} />
        <LocateButton following={following} onPress={onLocate} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  controls: { position: 'absolute', right: 16, gap: 12 },
});