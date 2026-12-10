/** Minuscolo e senza accenti: "Cortina d'Ampezzo" e "cortina d'ampezzo" coincidono. */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Distanza in linea d'aria (km) tra due punti [lng, lat]. */
export function distanceKm([lng1, lat1]: [number, number], [lng2, lat2]: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a)); // 12742 = diametro della Terra in km
}

/** "3,4 km" sotto i 10 km, "38 km" sopra. */
export function formatDistance(km: number): string {
  return km < 10 ? `${km.toFixed(1).replace('.', ',')} km` : `${Math.round(km)} km`;
}

/** Bandierina emoji dal codice ISO ("IT" → 🇮🇹). */
export function countryFlag(code: string | null): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** "L'Aquila, Italia" (salta le parti mancanti). */
export function formatPlace(resort: { region: string | null; countryName: string | null }): string {
  return [resort.region, resort.countryName].filter(Boolean).join(', ');
}
