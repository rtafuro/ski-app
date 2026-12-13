import { useEffect } from 'react';

import { MOCK_FRIENDS } from '@/features/friends/mock-friends';
import { MOCK_GROUPS } from '@/features/groups/mock-groups';
import { directChannelId, groupChannelId } from './channels';
import type { Message, NewMessage } from './types';

const MOCK_AUDIO = require('../../../assets/sounds/mock-clip.wav');
const MOCK_AUDIO_MS = 1600;
const INTERVAL_MS = 45_000;

const MOCK_TEXTS = [
  'Ci vediamo al rifugio?',
  'Ultima pista e poi pranzo',
  'Sono in coda alla seggiovia',
  'La nera è ghiacciata, occhio!',
  'Dove siete?',
  'Vi aspetto in fondo alla pista',
];

/** Forma d'onda finta: barre casuali, più basse ai bordi. */
function randomWaveform(bars = 32): number[] {
  return Array.from({ length: bars }, (_, i) => Math.sin((Math.PI * (i + 0.5)) / bars) * (0.3 + Math.random() * 0.7));
}

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

/** Finché non c'è il backend: ogni tanto un amico online "manda" un testo o un audio (a volte come risposta). */
export function useMockIncomingMessages(addMessage: (message: NewMessage) => void, getMessages: () => Message[]) {
  useEffect(() => {
    const id = setInterval(() => {
      const online = MOCK_FRIENDS.filter((f) => f.online);
      if (online.length === 0) return;
      const sender = pick(online);
      // In uno dei suoi gruppi, oppure (circa 1 volta su 3) in privato.
      const groups = MOCK_GROUPS.filter((g) => g.memberIds.includes(sender.id));
      const channelId =
        groups.length === 0 || Math.random() < 0.3 ? directChannelId(sender) : groupChannelId(pick(groups));
      // Circa una volta su tre risponde all'ultimo messaggio del canale, se non è suo.
      const last = getMessages().filter((m) => m.channelId === channelId).at(-1);
      const replyToId = last && last.senderId !== sender.id && Math.random() < 0.33 ? last.id : undefined;
      const base = { channelId, senderId: sender.id, senderName: sender.name, replyToId };
      addMessage(
        Math.random() < 0.5
          ? { ...base, kind: 'text', text: pick(MOCK_TEXTS) }
          : { ...base, kind: 'audio', source: MOCK_AUDIO, durationMs: MOCK_AUDIO_MS, waveform: randomWaveform() },
      );
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [addMessage, getMessages]);
}
