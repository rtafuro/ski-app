import type { AudioSource } from 'expo-audio';

export type Channel = {
  id: string;
  name: string;
  kind: 'group' | 'direct';
};

type BaseMessage = {
  id: string;
  channelId: string;
  /* `ME_ID` per i miei messaggi, altrimenti l'id dell'amico. */
  senderId: string;
  senderName: string;
  createdAt: number;
  /* Testo: letto quando la chat è aperta. Audio: letto quando è stato ascoltato. */
  read: boolean;
  /* Messaggio a cui risponde (stesso canale). */
  replyToId?: string;
};

export type TextMessage = BaseMessage & { kind: 'text'; text: string };

export type AudioMessage = BaseMessage & {
  kind: 'audio';
  /* File registrato (uri) o audio incluso nell'app (require) per i messaggi finti. */
  source: AudioSource;
  durationMs: number;
  /* Forma d'onda (livelli 0…1) per disegnare le barre nella bolla. */
  waveform?: number[];
};

export type Message = TextMessage | AudioMessage;

/** Messaggio da inviare o ricevuto: id, data e stato di lettura li assegna lo store. */
export type NewMessage = Omit<TextMessage, 'id' | 'createdAt' | 'read'> | Omit<AudioMessage, 'id' | 'createdAt' | 'read'>;

export const ME_ID = 'me';
