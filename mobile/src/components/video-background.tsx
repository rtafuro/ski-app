import { useEventListener } from 'expo';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView, type VideoPlayer, type VideoSource } from 'expo-video';
import { useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

const FADE_MS = 400;
const VIDEO_OPACITY = 0.4;

type Props = {
  sources: VideoSource[];
};

/**
 * Sfondo a schermo intero che riproduce le clip una dopo l'altra, in loop.
 * Senza clip mostra un gradiente.
 */
export function VideoBackground({ sources }: Props) {
  if (sources.length === 0) {
    return (
      <LinearGradient
        colors={['#1B3A57', '#0B2236', colors.night]}
        style={StyleSheet.absoluteFill}
      />
    );
  }
  return <VideoPlaylist sources={sources} />;
}

type Slot = 'a' | 'b';

/**
 * Passaggio istantaneo tra le clip con due player: mentre uno è visibile e in riproduzione,
 * l'altro tiene già caricata la clip successiva, ferma al primo fotogramma.
 * Quando la clip finisce i due si scambiano, e quello appena nascosto carica la clip dopo.
 */
function VideoPlaylist({ sources }: Props) {
  const single = sources.length === 1;
  const opacity = useRef(new Animated.Value(0)).current;
  const [active, setActive] = useState<Slot>('a');
  const activeRef = useRef<Slot>('a');
  const started = useRef(false);
  const clipIndex = useRef<Record<Slot, number>>({ a: 0, b: 1 % sources.length });

  const setup = (p: VideoPlayer) => {
    p.muted = true;
    p.loop = single;
  };
  const players: Record<Slot, VideoPlayer> = {
    a: useVideoPlayer(sources[0], setup),
    b: useVideoPlayer(single ? null : sources[1], setup),
  };

  function switchTo(next: Slot) {
    const prev: Slot = next === 'a' ? 'b' : 'a';
    activeRef.current = next;
    setActive(next);
    players[next].currentTime = 0;
    players[next].play();

    // Il player appena nascosto prepara la clip successiva.
    const upcoming = (clipIndex.current[next] + 1) % sources.length;
    clipIndex.current[prev] = upcoming;
    players[prev].replaceAsync(sources[upcoming]);
  }

  function usePlayerEvents(slot: Slot) {
    const player = players[slot];

    useEventListener(player, 'statusChange', ({ status }) => {
      // Avvio della prima clip, solo quando è pronta (sul web play() prima del caricamento va perso).
      if (status === 'readyToPlay' && slot === 'a' && !started.current) {
        started.current = true;
        player.play();
        Animated.timing(opacity, { toValue: VIDEO_OPACITY, duration: FADE_MS, useNativeDriver: true }).start();
      }
    });

    useEventListener(player, 'playingChange', ({ isPlaying }) => {
      // Dopo replaceAsync alcune piattaforme (es. web) avviano da sole la clip: il player nascosto
      // deve restare fermo all'inizio finché non tocca a lui.
      if (isPlaying && activeRef.current !== slot) {
        player.pause();
        player.currentTime = 0;
      }
    });

    useEventListener(player, 'playToEnd', () => {
      if (single || activeRef.current !== slot) return;
      switchTo(slot === 'a' ? 'b' : 'a');
    });
  }

  usePlayerEvents('a');
  usePlayerEvents('b');

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.night }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
        {(['a', 'b'] as const).map((slot) =>
          single && slot === 'b' ? null : (
            <VideoView
              key={slot}
              player={players[slot]}
              style={[StyleSheet.absoluteFill, { opacity: active === slot ? 1 : 0 }]}
              contentFit="cover"
              nativeControls={false}
              allowsPictureInPicture={false}
              fullscreenOptions={{ enable: false }}
              surfaceType="textureView"
            />
          ),
        )}
      </Animated.View>
    </View>
  );
}
