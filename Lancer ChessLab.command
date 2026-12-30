#!/bin/zsh -f
# Double-clic depuis le Finder ou lancement depuis n'importe quel dossier.
set -eu
cd -- "${0:A:h}"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
mkdir -p .chesslab

echec() {
  print -u2 -- "\n$1"
  if [[ -t 0 ]]; then read -r "?Appuyez sur Entrée pour quitter."; fi
  exit 1
}

# Éviter de créer un second serveur sur une autre origine (stockage distinct).
url=http://localhost:5173/
if curl -fs --noproxy '*' --max-time 2 "$url" | grep -q '<title>ChessLab</title>'; then
  print "ChessLab est déjà lancé sur $url"
  if [[ ${1:-} != --no-open ]]; then open "$url"; fi
  exit 0
fi

if ! command -v npm >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' 2>/dev/null; then
  # Empreintes publiées sur https://nodejs.org/dist/v24.24.0/SHASUMS256.txt
  case "$(uname -m)" in
    arm64) arch=arm64; sha=a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14 ;;
    x86_64) arch=x64; sha=584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272 ;;
    *) echec "Installez Node.js 24 et npm depuis https://nodejs.org/." ;;
  esac
  runtime="node-v24.24.0-darwin-$arch"
  if [[ ! -x .chesslab/$runtime/bin/npm ]]; then
    print "Premier lancement · téléchargement de Node.js pour ce dossier…"
    stage=$(mktemp -d .chesslab/install.XXXXXX)
    curl --fail --show-error --progress-bar --retry 2 --connect-timeout 15 \
      "https://nodejs.org/dist/v24.24.0/$runtime.tar.gz" -o "$stage/node.tar.gz" ||
      echec "Téléchargement impossible. Vérifiez la connexion à nodejs.org."
    print "$sha  $stage/node.tar.gz" | shasum -a 256 -c - ||
      echec "L'archive Node.js ne correspond pas à l'empreinte attendue. Installation arrêtée."
    tar -xzf "$stage/node.tar.gz" -C "$stage" && mv "$stage/$runtime" .chesslab/ ||
      echec "Impossible de préparer Node.js dans .chesslab."
    unlink "$stage/node.tar.gz"
    rmdir "$stage"
  fi
  export PATH="$PWD/.chesslab/$runtime/bin:$PATH"
fi

fingerprint="$(shasum -a 256 package.json package-lock.json) $(node -p 'process.arch + process.versions.node')"
stamp=node_modules/.chesslab-install
if [[ ! -x node_modules/.bin/vite || ! -f $stamp || "$(cat "$stamp")" != "$fingerprint" ]]; then
  print "Préparation des dépendances de ChessLab…"
  npm ci --include=dev --no-audit --no-fund --ignore-scripts ||
    echec "Installation impossible. Vérifiez la connexion au registre npm, puis relancez ChessLab."
  print -r -- "$fingerprint" > "$stamp"
fi

print "\nChessLab · $url\nGardez cette fenêtre ouverte. Pour arrêter, utilisez Ctrl+C.\n"
vite_args=(--host localhost --port 5173 --strictPort)
if [[ ${1:-} != --no-open ]]; then vite_args+=(--open); fi
npm run dev -- "${vite_args[@]}" || echec "Le serveur ne peut pas démarrer. Vérifiez que le port 5173 est libre."
