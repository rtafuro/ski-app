/** Variabile (read only) contenente le informazioni per inizializzare la `SkiMap`. */
export const MapInfo = {
    /* Chiave pubblica per accedere alle api di Map Tiler. */
    mapTilerKey: process.env.EXPO_PUBLIC_MAPTILER_KEY ?? '',

    /* Url dello stile della mappa (impostata su 'Winter' con migliore definizione delle piste). */
    mapStyleUrl: `https://api.maptiler.com/maps/winter-v2/style.json?key=${process.env.EXPO_PUBLIC_MAPTILER_KEY}`,

    /* Dove si apre la mappa finché il GPS non risponde (impostata di default su Dolomiti, Sella Ronda). */
    mapDefaultOrigin: [11.78, 46.53] as [number, number],

    /* Zoom default finché il GPS non risponde. */
    mapDefaultZoom: 11,

    /** Zoom usato quando la mappa si centra sulla posizione dell'utente:
      * si leggono bene piste e impianti.
      */
    mapUserZoom: 15,

    /* Modello di elevazione del terreno, usato per la vista 3D. */
    terrainUrl: `https://api.maptiler.com/tiles/terrain-rgb-v2/tiles.json?key=${process.env.EXPO_PUBLIC_MAPTILER_KEY}`,

    /* Identificativo del tipo di terreno. */
    terrainSourceID: 'terrain',

    /** Rilievo leggermente accentuato: aiuta a leggere creste e canaloni.
     * Un valore pari a 1 fa fede al rilievo reale.
     */
    terrainExaggeration: 1.2,

    /** Inclinazione della vista 3D espressa in gradi (0 = dall'alto). */
    pitch3D: 60

} as const;