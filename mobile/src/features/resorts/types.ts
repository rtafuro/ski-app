/** Comprensorio sciistico, generato da scripts/build-resorts.mjs. */
export type Resort = {
  id: string;
  name: string;
  /* Codice ISO della nazione, es. "IT". */
  country: string | null;
  /* Nome della nazione in italiano, es. "Italia". */
  countryName: string | null;
  /* Provincia o regione, es. "L'Aquila". */
  region: string | null;
  /* Centro del comprensorio [lng, lat]. */
  center: [number, number];
  /* Rettangolo che lo contiene [ovest, sud, est, nord]. */
  bounds: [number, number, number, number];
  /* Orientamento consigliato (gradi) per la vista 3D. */
  bearing: number;
  minElevation: number | null;
  maxElevation: number | null;
  /* Numero di impianti di risalita. */
  lifts: number;
  /* Km di piste per difficoltà. */
  runsKm: { easy: number; intermediate: number; advanced: number };
};
