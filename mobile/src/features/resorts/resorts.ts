import type { Resort } from './types';

/**
 * Tutti i comprensori. Uso `require` invece di `import` di proposito:
 * con `import` TypeScript dedurrebbe il tipo di ~5000 oggetti e diventerebbe lentissimo.
 */
export const RESORTS: Resort[] = require('./resorts.json');

/** Ricerca veloce per id (usata quando si tocca un fiocco sulla mappa). */
export const RESORTS_BY_ID = new Map(RESORTS.map((r) => [r.id, r]));
