import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type BiometricKind = 'face' | 'fingerprint' | 'none';

/** Rileva il tipo di biometria disponibile e espone una funzione per autenticarsi. */
export function useBiometrics() {
  const [kind, setKind] = useState<BiometricKind | null>(null);

  useEffect(() => {
    (async () => {
      const [hasHardware, enrolled, types] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.supportedAuthenticationTypesAsync(),
      ]);
      if (!hasHardware || !enrolled) return setKind('none');
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return setKind('face');
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return setKind('fingerprint');
      setKind('none');
    })().catch(() => setKind('none'));
  }, []);

  const authenticate = useCallback(
    () =>
      LocalAuthentication.authenticateAsync({
        promptMessage: 'Accedi al tuo account',
        cancelLabel: 'Annulla',
        fallbackLabel: 'Usa codice',
      }),
    [],
  );

  const label =
    kind === 'face'
      ? Platform.OS === 'ios' ? 'Accedi con Face ID' : 'Accedi con il volto'
      : kind === 'fingerprint'
        ? Platform.OS === 'ios' ? 'Accedi con Touch ID' : "Accedi con l'impronta"
        : 'Accedi';

  return { kind, label, authenticate };
}
