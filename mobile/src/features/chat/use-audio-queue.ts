import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useState } from 'react';

import type { AudioMessage } from './types';

/** Riproduce i messaggi audio uno dopo l'altro; `onPlayed` viene chiamato a fine messaggio. */
export function useAudioQueue(onPlayed: (message: AudioMessage) => void) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [queue, setQueue] = useState<AudioMessage[]>([]);
  const current = queue[0] ?? null;

  useEffect(() => {
    if (!current) return;
    player.replace(current.source);
    player.play();
  }, [current?.id]);

  useEffect(() => {
    if (!status.didJustFinish || !current) return;
    onPlayed(current);
    setQueue((q) => q.slice(1));
  }, [status.didJustFinish]);

  return {
    playingId: current?.id ?? null,
    play: (messages: AudioMessage[]) => setQueue(messages),
    stop: () => {
      player.pause();
      setQueue([]);
    },
  };
}
