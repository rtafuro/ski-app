/** Amico con la sua ultima posizione condivisa. */
export type Friend = {
  id: string;
  name: string;
  /* Colore dell'avatar (anche del pallino sulla mappa, al passo 2). */
  color: string;
  online: boolean;
  /* Ultima posizione [lng, lat]; null se non l'ha mai condivisa. */
  position: [number, number] | null;
  /* Quando è arrivata l'ultima posizione (ms). */
  updatedAt: number;
};
