import type { Friend } from './types';

const minutesAgo = (m: number) => Date.now() - m * 60_000;

/** Dati finti finché non c'è il backend (posizioni intorno al Sella Ronda). */
export const MOCK_FRIENDS: Friend[] = [
  { id: '1', name: 'Marco', color: '#F2994A', online: true, position: [11.7712, 46.5321], updatedAt: minutesAgo(2) },
  { id: '2', name: 'Giulia', color: '#BB6BD9', online: true, position: [11.8034, 46.5402], updatedAt: minutesAgo(0) },
  { id: '3', name: 'Sara', color: '#27AE60', online: true, position: [11.7591, 46.5188], updatedAt: minutesAgo(6) },
  { id: '4', name: 'Luca', color: '#56CCF2', online: false, position: [11.8467, 46.5512], updatedAt: minutesAgo(70) },
];

/** Amici per id: per trovare il mittente di un messaggio. */
export const FRIENDS_BY_ID: Record<string, Friend> = Object.fromEntries(MOCK_FRIENDS.map((f) => [f.id, f]));
