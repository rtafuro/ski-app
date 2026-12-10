import type { Ref } from 'react';

import type { Resort } from '@/features/resorts/types';

/* Modalità visualizzazione della mappa. */
export type MapMode = '2d' | '3d';

/* Tipo che memorizza lo stato dei permessi sulla posizione. */
export type LocationStatus = 'loading' | 'granted' | 'denied' | 'unavailable';

/** 
 * Struttura dati che contiene le informazioni della posizione
 * gps necessarie per la localizzazione.
 */
export type UserLocation = {
  /* Distanza (deg) angolare di un punto dall'Equatore. */
  latitude: number;

  /* Distanza (deg) angolare di un punto dal meridiano di Greenwich */
  longitude: number;

  /* Distanza (m) verticale di un punto rispetto al livello del mare */
  altitude: number | null;

  /* Raggio di incertezza (m) */
  accuracy: number | null;

  /* Incertezza verticale (m) */
  altitudeAccuracy: number | null;
};

/* Comandi che la schermata può dare alla mappa. */
export type SkiMapRef = {
  flyToResort: (resort: Resort) => void;
};

/* Parametri del componente `SkiMap`. */
export type SkiMapProps = {
  location: UserLocation | null;
  ref?: Ref<SkiMapRef>;
  /* Tocco su un fiocco. */
  onResortPress: (resort: Resort) => void;
  /* Spazio occupato in basso da altri elementi (es. la scheda): i pulsanti salgono. */
  bottomInset: number;
};