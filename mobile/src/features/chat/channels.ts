import { MOCK_FRIENDS } from '@/features/friends/mock-friends';
import type { Friend } from '@/features/friends/types';
import { MOCK_GROUPS } from '@/features/groups/mock-groups';
import type { Group } from '@/features/groups/types';
import type { Channel, Message } from './types';
import { ME_ID } from './types';

export function directChannelId(friend: Friend): string {
  return `dm-${friend.id}`;
}

export function groupChannelId(group: Group): string {
  return `group-${group.id}`;
}

export function getChannel(id: string): Channel | null {
  const group = MOCK_GROUPS.find((g) => groupChannelId(g) === id);
  if (group) return { id, name: group.name, kind: 'group' };
  const friend = MOCK_FRIENDS.find((f) => directChannelId(f) === id);
  return friend ? { id, name: friend.name, kind: 'direct' } : null;
}

/** "0:04" */
export function formatAudioDuration(ms: number): string {
  const seconds = Math.max(1, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Chi ha scritto il messaggio, come lo vedo io: "Tu" o il nome. */
export function senderLabel(message: Message): string {
  return message.senderId === ME_ID ? 'Tu' : message.senderName;
}

/** Anteprima di una riga: il testo, oppure "🎙 Vocale 0:02". */
export function messagePreview(message: Message): string {
  return message.kind === 'text' ? message.text : `🎙 Vocale ${formatAudioDuration(message.durationMs)}`;
}
