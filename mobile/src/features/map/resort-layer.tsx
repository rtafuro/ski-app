import { useRef } from 'react';
import {
  GeoJSONSource,
  type GeoJSONSourceProps,
  type GeoJSONSourceRef,
  Images,
  Layer,
} from '@maplibre/maplibre-react-native';

import { colors } from '@/constants/theme';
import { RESORTS, RESORTS_BY_ID } from '@/features/resorts/resorts';
import type { Resort } from '@/features/resorts/types';

/** Un punto per comprensorio: la mappa li raggruppa da sola quando si allontana. */
const RESORTS_GEOJSON: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: 'FeatureCollection',
  features: RESORTS.map((r) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: r.center },
    properties: { id: r.id, name: r.name },
  })),
};

/** Gli stessi font dello stile MapTiler Winter (altri font non verrebbero caricati). */
const LABEL_FONT = ['Roboto Bold', 'Noto Sans Bold'];

type PressEvent = Parameters<NonNullable<GeoJSONSourceProps['onPress']>>[0];

type ResortLayerProps = {
  onResortPress: (resort: Resort) => void;
  onClusterPress: (center: [number, number], zoom: number) => void;
};

/** Fiocchi dei comprensori, raggruppati in cerchi numerati a zoom basso. */
export function ResortLayer({ onResortPress, onClusterPress }: ResortLayerProps) {
  const sourceRef = useRef<GeoJSONSourceRef>(null);

  async function handlePress(event: PressEvent) {
    event.stopPropagation(); // il tocco su un fiocco non deve espandere la mappa
    const feature = event.nativeEvent.features[0];
    if (feature?.geometry.type !== 'Point') return;
    const center = feature.geometry.coordinates as [number, number];
    const props = feature.properties ?? {};

    if (props.cluster) {
      // Zoom minimo al quale il gruppo si divide.
      const zoom = await sourceRef.current?.getClusterExpansionZoom(props.cluster_id);
      if (zoom != null) onClusterPress(center, zoom);
      return;
    }

    const resort = RESORTS_BY_ID.get(props.id);
    if (resort) onResortPress(resort);
  }

  return (
    <>
      <Images images={{ 'resort-marker': require('../../../assets/images/resort-marker.png') }} />

      <GeoJSONSource
        id="resorts"
        ref={sourceRef}
        data={RESORTS_GEOJSON}
        cluster
        clusterRadius={45}
        clusterMaxZoom={8}
        onPress={handlePress}
      >
        {/* Gruppi: cerchio scuro con il numero di comprensori. */}
        <Layer
          id="resort-clusters"
          type="circle"
          filter={['has', 'point_count']}
          paint={{
            'circle-color': colors.night,
            'circle-stroke-color': colors.accent,
            'circle-stroke-width': 2,
            'circle-radius': ['step', ['get', 'point_count'], 16, 10, 20, 50, 26],
          }}
        />
        <Layer
          id="resort-cluster-count"
          type="symbol"
          filter={['has', 'point_count']}
          layout={{
            'text-field': ['get', 'point_count_abbreviated'],
            'text-font': LABEL_FONT,
            'text-size': 13,
            'text-allow-overlap': true,
          }}
          paint={{ 'text-color': colors.snow }}
        />

        {/* Singoli comprensori: badge col fiocco, nome da zoom 9 in su. */}
        <Layer
          id="resort-points"
          type="symbol"
          filter={['!', ['has', 'point_count']]}
          layout={{
            'icon-image': 'resort-marker',
            // Piccolo da lontano, un po' più grande quando si è vicini al comprensorio.
            'icon-size': ['interpolate', ['linear'], ['zoom'], 4, 0.25, 12, 0.38],
            'icon-allow-overlap': true,
            'text-field': ['step', ['zoom'], '', 9, ['get', 'name']],
            'text-font': LABEL_FONT,
            'text-size': 13,
            'text-anchor': 'top',
            'text-offset': [0, 1.3],
            'text-optional': true,
          }}
          paint={{
            'text-color': colors.night,
            'text-halo-color': colors.snow,
            'text-halo-width': 1.5,
          }}
        />
      </GeoJSONSource>
    </>
  );
}
