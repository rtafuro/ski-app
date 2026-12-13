import {
  RecordingPresets,
  type RecordingOptions,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

/** Pressioni più brevi sono considerate tocchi accidentali. */
const MIN_DURATION_MS = 400;
/** Ogni quanto si legge il livello del microfono (ms). */
const METER_INTERVAL_MS = 80;
/** Livello in dB sotto il quale la barra è al minimo. */
const SILENCE_DB = -50;

/* Fuori dal componente: le opzioni devono restare le stesse a ogni render. */
const RECORDING_OPTIONS: RecordingOptions = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };

/** Da dB (es. -160…0) a un livello 0…1 per le barre. */
function normalize(db: number | undefined): number {
  if (db === undefined) return 0;
  return Math.max(0, Math.min(1, (db - SILENCE_DB) / -SILENCE_DB));
}

/**
 * Registrazione "tieni premuto per parlare".
 * `onClip` riceve il file, la durata e i livelli del suono; `cancel()` scarta la registrazione.
 */
export function usePushToTalk(onClip: (uri: string, durationMs: number, levels: number[]) => void) {
  const recorder = useAudioRecorder(RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, METER_INTERVAL_MS);
  const [talking, setTalking] = useState(false);
  const [levels, setLevels] = useState<number[]>([]);
  /* Copia sempre aggiornata, letta al momento dell'invio. */
  const levelsRef = useRef<number[]>([]);
  const pressed = useRef(false);
  const recording = useRef(false);
  /* Registratore già preparato (es. pressione rilasciata durante la preparazione): si riusa. */
  const prepared = useRef(false);
  /* Preparazione in corso: una seconda pressione non ne avvia un'altra. */
  const preparing = useRef(false);
  const startedAt = useRef(0);

  // Durante la registrazione accumula un livello a ogni lettura del microfono.
  useEffect(() => {
    if (!talking || !recorderState.isRecording) return;
    levelsRef.current = [...levelsRef.current, normalize(recorderState.metering)];
    setLevels(levelsRef.current);
  }, [recorderState.durationMillis]);

  async function start() {
    pressed.current = true;
    if (preparing.current || recording.current) return;
    preparing.current = true;
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        Alert.alert('Microfono non disponibile', "Consenti l'accesso al microfono per mandare messaggi vocali.");
        return;
      }
      if (!prepared.current) {
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        prepared.current = true;
      }
    } finally {
      preparing.current = false;
    }
    // Rilasciato mentre il microfono si preparava: resta pronto per la prossima pressione.
    if (!pressed.current) return;

    recorder.record();
    recording.current = true;
    startedAt.current = Date.now();
    levelsRef.current = [];
    setLevels([]);
    setTalking(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }

  /** Ferma la registrazione: `send` = invia, altrimenti la scarta. */
  async function finish(send: boolean) {
    pressed.current = false;
    if (!recording.current) return;
    recording.current = false;
    prepared.current = false; // stop() chiude la sessione: la prossima volta va ripreparato
    setTalking(false);

    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    if (!send) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    const durationMs = Date.now() - startedAt.current;
    if (!recorder.uri || durationMs < MIN_DURATION_MS) return;

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClip(recorder.uri, durationMs, levelsRef.current);
  }

  return {
    talking,
    /* Livelli registrati finora (0…1), per le barre in tempo reale. */
    levels,
    elapsedMs: talking ? recorderState.durationMillis : 0,
    start,
    stop: () => finish(true),
    cancel: () => finish(false),
  };
}
