import { type ComponentProps, useEffect, useState } from 'react';
import type { Map } from '@maplibre/maplibre-react-native';

import { MapInfo } from './constants';

type MapStyle = ComponentProps<typeof Map>['mapStyle'];

/** Livelli dello stile Winter che duplicano i nostri (i fiocchi dei comprensori). */
const HIDDEN_LAYERS = new Set(['Ski resort labels']);

/**
 * Stile della mappa senza i livelli doppioni.
 * `null` finché lo stile non è pronto; se il download fallisce usa l'URL originale
 * (la mappa funziona comunque, con i fiocchi di MapTiler in più).
 */
export function useMapStyle(): MapStyle | null {
  const [style, setStyle] = useState<MapStyle | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(MapInfo.mapStyleUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        setStyle({ ...json, layers: json.layers.filter((l: { id: string }) => !HIDDEN_LAYERS.has(l.id)) });
      })
      .catch(() => {
        if (!cancelled) setStyle(MapInfo.mapStyleUrl);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return style;
}
