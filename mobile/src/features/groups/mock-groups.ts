import type { Group } from './types';

/** Dati finti finché non c'è il backend. */
export const MOCK_GROUPS: Group[] = [
  { id: 'sella-ronda', name: 'Gruppo Sella Ronda', memberIds: ['1', '2', '3'] },
  { id: 'cervinia', name: 'Weekend Cervinia', memberIds: ['1', '4'] },
];
