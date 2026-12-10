#!/usr/bin/env node
/**
 * Genera src/features/resorts/resorts.json dai comprensori di OpenSkiMap.
 * Dati: © OpenSkiMap, © OpenStreetMap contributors (licenza ODbL).
 *
 * Uso: npm run resorts
 */
import { stat, writeFile } from 'node:fs/promises';

const SOURCE_URL = 'https://tiles.openskimap.org/geojson/ski_areas.geojson';
const OUTPUT = new URL('../src/features/resorts/resorts.json', import.meta.url);

/** Raggio usato quando OpenSkiMap non fornisce le dimensioni del comprensorio. */
const FALLBACK_RADIUS_M = 1500;
const METERS_PER_DEGREE = 111_320;

const round = (n, decimals = 5) => Math.round(n * 10 ** decimals) / 10 ** decimals;
const roundOrNull = (n) => (typeof n === 'number' ? Math.round(n) : null);

/** Nomi delle nazioni in italiano ("IT" → "Italia"), usati da ricerca e scheda. */
const COUNTRY_NAMES = new Intl.DisplayNames(['it'], { type: 'region' });

/** Somma i km delle difficoltà indicate (OpenSkiMap usa la scala internazionale). */
const km = (byDifficulty, keys) =>
  round(keys.reduce((sum, k) => sum + (byDifficulty?.[k]?.lengthInKm ?? 0), 0), 1);

/** Rettangolo [ovest, sud, est, nord] che contiene il comprensorio. */
function boundsFrom([lng, lat], hint) {
  const w = hint?.rotatedWidthMeters;
  const h = hint?.rotatedHeightMeters;
  // Metà diagonale: contiene il comprensorio qualunque sia il suo orientamento.
  const r = w && h ? Math.hypot(w, h) / 2 : FALLBACK_RADIUS_M;
  const dLat = r / METERS_PER_DEGREE;
  const dLng = r / (METERS_PER_DEGREE * Math.cos((lat * Math.PI) / 180));
  return [round(lng - dLng), round(lat - dLat), round(lng + dLng), round(lat + dLat)];
}

function centerOf(feature) {
  return (
    feature.properties.viewportHint?.center ??
    (feature.geometry.type === 'Point' ? feature.geometry.coordinates : null)
  );
}

function countLifts(byType = {}) {
  return Object.values(byType).reduce((sum, t) => sum + (t.count ?? 0), 0);
}

console.log('▸ Scarico i comprensori da OpenSkiMap…');
const res = await fetch(SOURCE_URL);
if (!res.ok) throw new Error(`Download fallito: HTTP ${res.status}`);
const { features } = await res.json();

const resorts = [];
for (const feature of features) {
  const p = feature.properties;
  if (!p.name || !p.activities?.includes('downhill')) continue;
  if (p.status && p.status !== 'operating') continue; // niente abbandonati o in progetto
  const center = centerOf(feature);
  if (!center) continue;

  const place = p.places?.[0];
  const runs = p.statistics?.runs?.byActivity?.downhill?.byDifficulty;

  resorts.push({
    id: p.id,
    name: p.name,
    country: place?.iso3166_1Alpha2 ?? null,
    countryName: place?.iso3166_1Alpha2 ? (COUNTRY_NAMES.of(place.iso3166_1Alpha2) ?? null) : null,
    region: place?.localized?.en?.region ?? null,
    center: [round(center[0]), round(center[1])],
    bounds: boundsFrom(center, p.viewportHint),
    bearing: Math.round(p.viewportHint?.bearing ?? 0),
    minElevation: roundOrNull(p.statistics?.minElevation),
    maxElevation: roundOrNull(p.statistics?.maxElevation),
    lifts: countLifts(p.statistics?.lifts?.byType),
    // Scala italiana: blu = facili, rosse = medie, nere = difficili.
    runsKm: {
      easy: km(runs, ['novice', 'easy']),
      intermediate: km(runs, ['intermediate']),
      advanced: km(runs, ['advanced', 'expert', 'extreme']),
    },
  });
}

resorts.sort((a, b) => a.name.localeCompare(b.name));
await writeFile(OUTPUT, JSON.stringify(resorts));

const { size } = await stat(OUTPUT);
console.log(`✔ ${resorts.length} comprensori salvati (${Math.round(size / 1024)} KB)`);
