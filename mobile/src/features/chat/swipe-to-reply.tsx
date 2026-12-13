import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { type ReactNode, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { colors } from '@/constants/theme';

/** Quanto trascinare a destra per rispondere, e quanto al massimo si sposta la riga. */
const THRESHOLD = 64;
const MAX_SHIFT = 96;

type SwipeToReplyProps = { onReply: () => void; children: ReactNode };

/** Trascina la riga verso destra per rispondere al messaggio (come su WhatsApp). */
export function SwipeToReply({ onReply, children }: SwipeToReplyProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const armed = useRef(false);
  const onReplyRef = useRef(onReply);
  onReplyRef.current = onReply;

  const gesture = usePanGesture({
    // Parte solo spostandosi a destra; un movimento verticale lascia scorrere la lista.
    activeOffsetX: 12,
    failOffsetX: -12,
    failOffsetY: [-12, 12],
    runOnJS: true,
    disableReanimated: true,
    onUpdate: (event) => {
      const x = Math.max(0, Math.min(MAX_SHIFT, event.translationX));
      translateX.setValue(x);
      const nowArmed = x >= THRESHOLD;
      if (nowArmed && !armed.current) void Haptics.selectionAsync();
      armed.current = nowArmed;
    },
    onDeactivate: () => {
      if (armed.current) onReplyRef.current();
    },
    onFinalize: () => {
      armed.current = false;
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
    },
  });

  const iconOpacity = translateX.interpolate({ inputRange: [0, THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View>
        <Animated.View style={[styles.icon, { opacity: iconOpacity }]}>
          <Ionicons name="arrow-undo" size={18} color={colors.snow} />
        </Animated.View>
        <Animated.View style={{ transform: [{ translateX }] }}>{children}</Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  icon: {
    position: 'absolute',
    left: 16,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});
