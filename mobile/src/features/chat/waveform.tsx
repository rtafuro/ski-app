import { StyleSheet, View } from 'react-native';

type WaveformProps = {
  /* Livelli tra 0 e 1, uno per barra. */
  levels: number[];
  color: string;
  height?: number;
};

/** Le classiche barre verticali del suono. */
export function Waveform({ levels, color, height = 24 }: WaveformProps) {
  return (
    <View style={[styles.row, { height }]}>
      {levels.map((level, i) => (
        <View
          key={i}
          style={[styles.bar, { backgroundColor: color, height: 3 + Math.max(0, Math.min(1, level)) * (height - 3) }]}
        />
      ))}
    </View>
  );
}

/** Riduce una sequenza di livelli a `count` barre (media di ogni tratto). */
export function downsample(levels: number[], count: number): number[] {
  if (levels.length <= count) return levels;
  const size = levels.length / count;
  return Array.from({ length: count }, (_, i) => {
    const chunk = levels.slice(Math.floor(i * size), Math.floor((i + 1) * size));
    return chunk.reduce((sum, l) => sum + l, 0) / Math.max(1, chunk.length);
  });
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  bar: { width: 3, borderRadius: 1.5 },
});
