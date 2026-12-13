/** Minuscolo e senza accenti: "Cortina d'Ampezzo" e "cortina d'ampezzo" coincidono. */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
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
