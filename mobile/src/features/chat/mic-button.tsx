import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { colors } from '@/constants/theme';

export const MIC_SIZE = 48;
/** Quanto trascinare a sinistra (px) per annullare il vocale. */
export const CANCEL_DISTANCE = 100;

type MicButtonProps = {
  talking: boolean;
  /* Spostamento orizzontale del dito (≤ 0), per far seguire il pulsante. */
  offsetX: number;
  onPressIn: () => void;
  onMove: (dx: number) => void;
  /* Rilascio: `cancelled` se il dito era oltre la soglia di annullamento. */
  onRelease: (cancelled: boolean) => void;
};

/** Tieni premuto per registrare; trascina a sinistra e rilascia per annullare. */
export function MicButton({ talking, offsetX, onPressIn, onMove, onRelease }: MicButtonProps) {
  const dx = useRef(0);
  const armed = useRef(false);
  const handlers = useRef({ onPressIn, onMove, onRelease });
  handlers.current = { onPressIn, onMove, onRelease };

  const gesture = usePanGesture({
    // Parte appena il dito tocca: la registrazione non deve aspettare un movimento.
    minDistance: 0,
    runOnJS: true,
    disableReanimated: true,
    onBegin: () => {
      dx.current = 0;
      armed.current = false;
      handlers.current.onPressIn();
    },
    onUpdate: (event) => {
      dx.current = Math.min(0, event.translationX);
      const nowArmed = dx.current <= -CANCEL_DISTANCE;
      if (nowArmed !== armed.current) void Haptics.selectionAsync();
      armed.current = nowArmed;
      handlers.current.onMove(dx.current);
    },
    onFinalize: () => {
      handlers.current.onRelease(armed.current);
      dx.current = 0;
      armed.current = false;
    },
  });

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessibilityRole="button"
        accessibilityLabel="Tieni premuto per registrare un vocale, trascina a sinistra per annullare"
        style={[
          styles.button,
          talking && styles.talking,
          { transform: [{ translateX: Math.max(offsetX, -CANCEL_DISTANCE - 20) }, { scale: talking ? 1.15 : 1 }] },
        ]}
      >
        <Ionicons name={talking ? 'radio' : 'mic'} size={24} color={talking ? colors.night : colors.snow} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIC_SIZE,
    height: MIC_SIZE,
    borderRadius: MIC_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(127, 212, 255, 0.18)',
    borderWidth: 1,
    borderColor: colors.accent,
  },
  talking: { backgroundColor: colors.accent },
});
