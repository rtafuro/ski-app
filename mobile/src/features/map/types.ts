import type { Ref } from 'react';

import type { Friend } from '@/features/friends/types';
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
  /* `coveredBottom`: px della mappa coperti in basso (es. dal pannello del comprensorio). */
  flyToResort: (resort: Resort, coveredBottom?: number) => void;
  /* Centra un punto qualsiasi (es. la posizione di un amico). */
  flyTo: (center: [number, number]) => void;
};

/* Parametri del componente `SkiMap`. */
export type SkiMapProps = {
  location: UserLocation | null;
  ref?: Ref<SkiMapRef>;
  /* Tocco su un fiocco. */
  onResortPress: (resort: Resort) => void;
  /* Px della mappa coperti in basso da altri elementi (es. il pannello del comprensorio): i pulsanti salgono. */
  bottomInset: number;
  /* true = schermo intero, false = riquadro nella pagina. */
  expanded: boolean;
  onToggleExpanded: () => void;
  /* Amici da mostrare sulla mappa (solo gli online). */
  friends: Friend[];
  onFriendPress: (friend: Friend) => void;
};