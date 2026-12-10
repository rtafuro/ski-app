import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VideoBackground } from '@/features/welcome/video-background';
import { APP_NAME, colors } from '@/constants/theme';
import { WELCOME_VIDEOS } from '@/features/welcome/welcome-videos';
import { FaceIdGlyph } from '@/features/auth/face-id-glyph';
import { useBiometrics } from '@/features/auth/use-biometrics';

export default function WelcomeScreen() {
  const { kind, label, authenticate } = useBiometrics();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSignIn() {
    if (kind === 'none') {
      router.push('/login');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await authenticate();
      if (result.success) {
        // TODO: recuperare la sessione salvata (SecureStore / Supabase) prima di entrare.
        router.replace('/home');
      } else if (result.error !== 'user_cancel' && result.error !== 'system_cancel') {
        setError('Autenticazione non riuscita. Riprova.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <VideoBackground sources={WELCOME_VIDEOS} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} />
      <LinearGradient
        colors={['transparent', 'rgba(7,19,31,0.85)']}
        locations={[0.35, 1]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.content}>
        <View style={styles.brand}>
          <Text style={styles.logo}>{APP_NAME}</Text>
          <Text style={styles.tagline}>La montagna, insieme.</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            // onPress={onSignIn}
            onPress={() => router.push('/home')}
            disabled={busy || kind === null}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => [styles.signIn, pressed && styles.pressed]}
          >
            <View style={styles.faceIdCircle}>
              {busy || kind === null ? (
                <ActivityIndicator color={colors.snow} />
              ) : (
                <FaceIdGlyph size={40} color={colors.snow} />
              )}
            </View>
            <Text style={styles.signInLabel}>{label}</Text>
          </Pressable>

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            onPress={() => router.push('/register')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.registerButton, pressed && styles.pressed]}
          >
            <Text style={styles.registerButtonText}>Crea un account</Text>
          </Pressable>

          {kind !== 'none' && (
            <Link href="/login" style={styles.altLogin}>
              Accedi con email
            </Link>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 24 },
  brand: { marginTop: 72, alignItems: 'center' },
  logo: { color: colors.snow, fontSize: 40, fontWeight: '800', letterSpacing: 6 },
  tagline: { color: colors.snowMuted, fontSize: 17, marginTop: 8, letterSpacing: 0.5 },
  actions: { alignItems: 'center', paddingBottom: 24, gap: 16 },
  signIn: { alignItems: 'center', gap: 12, marginBottom: 12 },
  faceIdCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  signInLabel: { color: colors.snow, fontSize: 16, fontWeight: '600' },
  error: { color: '#FFB4A8', fontSize: 14 },
  registerButton: {
    alignSelf: 'stretch',
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.snow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  registerButtonText: { color: colors.night, fontSize: 17, fontWeight: '700' },
  altLogin: { color: colors.snowMuted, fontSize: 15, padding: 4 },
  pressed: { opacity: 0.7 },
});
