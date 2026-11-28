#!/usr/bin/env bash
# Avvia l'app con il dev server di Expo, nel browser e/o sul telefono.
#
# Uso:
#   ./scripts/start.sh                 # browser + telefono: apre il browser e mostra il QR code
#   ./scripts/start.sh web             # come sopra (il QR resta comunque disponibile nel terminale)
#   ./scripts/start.sh phone           # solo telefono: mostra il QR code, non apre il browser
#   ./scripts/start.sh phone --tunnel  # telefono su un'altra rete (più lento della Wi-Fi)
#   ./scripts/start.sh ios-build       # compila e installa la development build sull'iPhone collegato via cavo
#
# Opzioni valide per tutte le modalità:
#   --clear            svuota la cache di Metro prima di avviare
#   PORT=8082 ...      usa un'altra porta (default 8081)
# Qualsiasi altro argomento viene passato a `expo start` (o `expo run:ios` per ios-build).

set -euo pipefail

# Lavora sempre dalla cartella mobile/, da qualunque punto venga lanciato lo script.
cd "$(dirname "$0")/.."

MODE="all"
case "${1:-}" in
  web | phone | ios-build | all) MODE="$1"; shift ;;
  -h | --help) sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
esac

if ! command -v node >/dev/null 2>&1; then
  echo "Errore: Node.js non è installato. Installalo da https://nodejs.org e riprova." >&2
  exit 1
fi

# Installa le dipendenze se mancano o se package.json è più recente dell'ultima installazione.
# --legacy-peer-deps aggira un conflitto di peer dependency tra pacchetti Expo (reanimated / react-native).
if [ ! -d node_modules ] || [ package.json -nt node_modules/.package-lock.json ]; then
  echo "▸ Installo le dipendenze..."
  npm install --legacy-peer-deps
fi

# Il web richiede react-native-web e react-dom.
if [ "$MODE" != "ios-build" ] && { [ ! -d node_modules/react-native-web ] || [ ! -d node_modules/react-dom ]; }; then
  echo "▸ Installo il supporto web..."
  npx expo install react-native-web react-dom -- --legacy-peer-deps
fi

PORT="${PORT:-8081}"
SDK="$(node -p "require('expo/package.json').version.split('.')[0]")"
HAS_DEV_CLIENT=false
[ -d node_modules/expo-dev-client ] && HAS_DEV_CLIENT=true
LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || true)"

print_phone_help() {
  echo
  echo "  📱 Telefono"
  if $HAS_DEV_CLIENT; then
    echo "     Il QR code apre la development build dell'app (installala prima con: ./scripts/start.sh ios-build)."
  else
    echo "     Il QR code apre Expo Go, che deve essere per la SDK ${SDK}."
    echo "     Attenzione: su iPhone l'Expo Go dell'App Store è fermo alla SDK 54 e non apre questo progetto."
    echo "     Su iPhone usa la development build: ./scripts/start.sh ios-build"
  fi
  if [[ " $* " != *" --tunnel "* ]]; then
    echo "     Telefono e Mac devono essere sulla stessa Wi-Fi${LAN_IP:+ (Mac: $LAN_IP)}."
    echo "     Reti diverse? Rilancia con: ./scripts/start.sh phone --tunnel"
  fi
  echo
}

case "$MODE" in
  ios-build)
    if ! xcodebuild -version >/dev/null 2>&1; then
      cat >&2 <<'EOF'
Errore: per compilare l'app per iPhone serve Xcode, che non risulta installato.
  1. Installa Xcode dal Mac App Store e aprilo una volta per completare l'installazione.
  2. Esegui: sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
  3. In Xcode → Settings → Accounts aggiungi il tuo Apple ID (va bene anche gratuito).
  4. Sull'iPhone attiva Impostazioni → Privacy e sicurezza → Modalità sviluppatore.
Poi collega l'iPhone via cavo e rilancia: ./scripts/start.sh ios-build
EOF
      exit 1
    fi
    if ! $HAS_DEV_CLIENT; then
      echo "▸ Installo expo-dev-client (serve per la development build)..."
      npx expo install expo-dev-client -- --legacy-peer-deps
    fi
    echo "▸ Compilo e installo l'app sull'iPhone collegato (la prima volta richiede diversi minuti)..."
    exec npx expo run:ios --device --port "$PORT" "$@"
    ;;
  phone)
    print_phone_help "$@"
    echo "▸ Avvio il dev server su http://localhost:${PORT} (Ctrl+C per fermare)"
    exec npx expo start --port "$PORT" "$@"
    ;;
  web | all)
    print_phone_help "$@"
    echo "▸ Avvio il dev server e apro il browser su http://localhost:${PORT} (Ctrl+C per fermare)"
    exec npx expo start --web --port "$PORT" "$@"
    ;;
esac
