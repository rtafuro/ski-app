import { StyleSheet, View } from 'react-native';

type Props = { size?: number; color?: string };

/** Icona Face ID disegnata con semplici View: quattro angoli, occhi, naso e sorriso. */
export function FaceIdGlyph({ size = 36, color = '#fff' }: Props) {
  const stroke = Math.max(2, Math.round(size / 16));
  const corner = size * 0.3;
  const radius = size * 0.22;
  const c = { position: 'absolute' as const, width: corner, height: corner, borderColor: color };

  return (
    <View style={{ width: size, height: size }}>
      <View style={[c, { top: 0, left: 0, borderTopWidth: stroke, borderLeftWidth: stroke, borderTopLeftRadius: radius }]} />
      <View style={[c, { top: 0, right: 0, borderTopWidth: stroke, borderRightWidth: stroke, borderTopRightRadius: radius }]} />
      <View style={[c, { bottom: 0, left: 0, borderBottomWidth: stroke, borderLeftWidth: stroke, borderBottomLeftRadius: radius }]} />
      <View style={[c, { bottom: 0, right: 0, borderBottomWidth: stroke, borderRightWidth: stroke, borderBottomRightRadius: radius }]} />

      <View style={[styles.eye, { top: size * 0.32, left: size * 0.28, width: stroke, height: size * 0.12, backgroundColor: color }]} />
      <View style={[styles.eye, { top: size * 0.32, right: size * 0.25, width: stroke, height: size * 0.12, backgroundColor: color }]} />
      <View
        style={{
          position: 'absolute',
          top: size * 0.32,
          left: size * 0.49 - stroke / 2,
          width: size * 0.06 + stroke,
          height: size * 0.22,
          borderRightWidth: stroke,
          borderBottomWidth: stroke,
          borderBottomRightRadius: stroke,
          borderColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: size * 0.56,
          left: size * 0.32,
          width: size * 0.36,
          height: size * 0.16,
          borderBottomWidth: stroke,
          borderBottomLeftRadius: size * 0.18,
          borderBottomRightRadius: size * 0.18,
          borderColor: color,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  eye: { position: 'absolute', borderRadius: 2 },
});
