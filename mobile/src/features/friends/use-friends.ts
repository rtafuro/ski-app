import { useEffect, useState } from 'react';

import { MOCK_FRIENDS } from './mock-friends';
import type { Friend } from './types';

/** Ogni quanto arriva un aggiornamento di posizione. */
const TICK_MS = 3000;
/** Spostamento massimo per aggiornamento, in gradi (~15 m). */
const STEP_DEG = 0.00015;

const jitter = () => (Math.random() - 0.5) * 2 * STEP_DEG;

/**
 * Amici con la posizione aggiornata in tempo reale.
 * Per ora simula il movimento degli amici online; col backend qui arriverà
 * la connessione WebSocket, e chi usa l'hook non dovrà cambiare nulla.
 */
export function useFriends(): Friend[] {
  const [friends, setFriends] = useState(MOCK_FRIENDS);

  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      setFriends((current) =>
        current.map((f) =>
          f.online && f.position
            ? { ...f, position: [f.position[0] + jitter(), f.position[1] + jitter()], updatedAt: now }
            : f,
        ),
      );
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  return friends;
}
