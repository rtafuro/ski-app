import { useMemo } from 'react';

import { RESORTS } from './resorts';
import { distanceKm } from '@/constants/geo';
import { normalize } from './resort-utils';
import type { Resort } from './types';

export type ResortResult = { resort: Resort; distanceKm: number | null };

const MAX_RESULTS = 30;
const NEARBY_COUNT = 10;

/** Testi già normalizzati, calcolati una sola volta all'avvio. */
const INDEX = RESORTS.map((resort) => ({
  resort,
  name: normalize(resort.name),
  place: normalize(`${resort.region ?? ''} ${resort.countryName ?? ''}`),
}));

/**
 * Senza testo: i comprensori più vicini (se c'è il GPS).
 * Con testo: prima i nomi che iniziano col testo, poi quelli che lo contengono,
 * poi le corrispondenze su provincia/nazione; a parità, i più vicini.
 */
export function useResortSearch(query: string, here: [number, number] | null): ResortResult[] {
  const lng = here?.[0];
  const lat = here?.[1];

  return useMemo(() => {
    const origin: [number, number] | null = lng != null && lat != null ? [lng, lat] : null;
    const withDistance = (resort: Resort): ResortResult => ({
      resort,
      distanceKm: origin ? distanceKm(origin, resort.center) : null,
    });
    const q = normalize(query.trim());

    if (!q) {
      if (!origin) return [];
      return RESORTS.map(withDistance)
        .sort((a, b) => a.distanceKm! - b.distanceKm!)
        .slice(0, NEARBY_COUNT);
    }

    const matches: (ResortResult & { rank: number })[] = [];
    for (const entry of INDEX) {
      const rank = entry.name.startsWith(q) ? 0 : entry.name.includes(q) ? 1 : entry.place.includes(q) ? 2 : -1;
      if (rank >= 0) matches.push({ rank, ...withDistance(entry.resort) });
    }
    matches.sort(
      (a, b) =>
        a.rank - b.rank ||
        (a.distanceKm ?? 0) - (b.distanceKm ?? 0) ||
        a.resort.name.localeCompare(b.resort.name),
    );
    return matches.slice(0, MAX_RESULTS).map(({ resort, distanceKm }) => ({ resort, distanceKm }));
  }, [query, lng, lat]);
}
