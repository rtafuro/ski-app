import { useEffect, useRef, useState } from 'react';

type LngLat = [number, number];
type Positions = Record<string, LngLat>;

/** Durata dello scivolamento verso la nuova posizione. */
const DURATION_MS = 1000;
/** ~30 aggiornamenti al secondo: fluido, senza pesare sulla mappa. */
const FRAME_MS = 33;

/** Parte veloce e rallenta alla fine. */
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Trasforma posizioni che cambiano "a scatti" in posizioni che scivolano.
 * `targets` deve cambiare identità solo quando arrivano posizioni nuove (usare useMemo).
 */
export function useSmoothPositions(targets: Positions): Positions {
  const [shown, setShown] = useState(targets);
  /* Ultime posizioni mostrate: punto di partenza della prossima animazione. */
  const shownRef = useRef(targets);

  useEffect(() => {
    const from = shownRef.current;
    const start = Date.now();
    let lastFrame = 0;
    let frame: number;

    const step = () => {
      const now = Date.now();
      const progress = Math.min(1, (now - start) / DURATION_MS);

      if (progress === 1 || now - lastFrame >= FRAME_MS) {
        lastFrame = now;
        const k = easeOutCubic(progress);
        const next: Positions = {};
        for (const [id, to] of Object.entries(targets)) {
          const f = from[id] ?? to; // amico nuovo: compare già al suo posto
          next[id] = [f[0] + (to[0] - f[0]) * k, f[1] + (to[1] - f[1]) * k];
        }
        shownRef.current = next;
        setShown(next);
      }

      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [targets]);

  return shown;
}
